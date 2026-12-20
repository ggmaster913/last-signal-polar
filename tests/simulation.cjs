// Expose state in a single Playwright tab only. The client never imports tests,
// and neither a URL parameter nor a keyboard shortcut can enable this fixture.
module.exports = async function openSimulation(page) {
 const base=new URL(process.env.GAME_URL || "http://127.0.0.1:4418/");
 if (!["127.0.0.1","localhost"].includes(base.hostname)) throw Error("Run npm run dev locally");
 await page.route(new URL("survivor/main.js",base).href+"*", async route=>{
   const response = await route.fetch();
   const body = await response.text();
   await route.fulfill({response,body:body+'\nwindow.survivor={g,mission,step:simulation,place,restore,advance,keys};\n'});
 });
 await page.goto(base.href);
 await page.waitForFunction(()=>!!window.survivor);
};
