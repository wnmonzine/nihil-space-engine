import {test,expect} from '@playwright/test';
test('native scene, cameras, telemetry and deterministic controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1600,height:1000});
 await page.goto('/');
 await expect(page.locator('#connection')).toHaveText('NATIVE HTTP · ONLINE');
 await expect(page.locator('#catalog button')).toHaveCount(10);
 await expect(page.locator('#viewport canvas')).toBeVisible();
 await expect(page.locator('#render-error')).toBeHidden();
 await page.locator('#fleet').getByRole('button',{name:'Explorer'}).click();
 await expect(page.locator('#selected-name')).toHaveText('Explorer');
 await expect(page.locator('#detail')).toContainText('100 / 100 J');
 await page.locator('#overview').click();
 await page.locator('#focus').click();
 await page.locator('#step').click();
 await expect(page.locator('#tick')).toHaveText('0001');
 await expect(page.locator('#detail')).toContainText('90 / 100 J');
 await page.locator('#horizon').fill('4');
 await page.locator('#jump').click();
 await expect(page.locator('#tick')).toHaveText('0004');
 await expect(page.locator('#events tr')).toHaveCount(8);
 await expect(page.locator('#missions .complete')).toHaveCount(2);
 await page.locator('#overview').click();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.screenshot({path:'test-results/screenshots/solar-mission-control.png',fullPage:true});
 await page.locator('#focus').click();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.screenshot({path:'test-results/screenshots/solar-vehicle-inspector.png',fullPage:true});
 await page.locator('#reset').click();
 await expect(page.locator('#tick')).toHaveText('0000');
 await page.locator('#scenario').selectOption('aster');
 await expect(page.locator('#catalog button')).toHaveCount(3);
 await page.locator('#speed').selectOption('250');
 await page.locator('#play').click();
 await expect(page.locator('#missions .complete')).toHaveCount(2);
 await page.locator('#play').click();
 await expect(page.locator('#play')).toContainText('Play');
 await page.locator('#overview').click();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.screenshot({path:'test-results/screenshots/aster-mission-control.png',fullPage:true});
 expect(errors).toEqual([]);
});

// Regression: focus no longer enlarges opaque world-space sprites.
test('focus labels stay in screen pixels and clear object silhouettes',async({page})=>{
 await page.setViewportSize({width:1600,height:1000});
 await page.goto('/');
 await expect(page.locator('#connection')).toHaveText('NATIVE HTTP · ONLINE');
 await expect(page.locator('#render-error')).toBeHidden();
 const layer=page.locator('.scene-label-layer');
 await expect(layer.locator('.scene-label')).toHaveCount(12);
 const frames=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 async function inspect(name){
  const label=layer.locator('.scene-label').filter({hasText:new RegExp('^'+name+'$')});
  await expect(label).toBeVisible();
  await expect(label).toHaveCSS('font-size','12px');
  await expect(label).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(label).toHaveCSS('pointer-events','none');
  await expect(layer.locator('.scene-label.placed')).toHaveCount(1);
  const geometry=await label.evaluate(el=>{
   const b=el.getBoundingClientRect(),v=el.parentElement.getBoundingClientRect();
   const x=v.left+v.width/2,y=v.top+v.height/2;
   return {width:b.width,height:b.height,clearance:Math.hypot(Math.max(b.left-x,0,x-b.right),Math.max(b.top-y,0,y-b.bottom)),inside:b.left>=v.left&&b.right<=v.right&&b.top>=v.top&&b.bottom<=v.bottom};
  });
  expect(geometry.width).toBeLessThanOrEqual(144);
  expect(geometry.height).toBeLessThanOrEqual(20);
  expect(geometry.clearance).toBeGreaterThan(14);
  expect(geometry.inside).toBe(true);
  return {label,width:geometry.width};
 }
 for(const name of ['Earth','Mars']){
  await page.locator('#catalog').getByRole('button',{name,exact:true}).click();
  await page.locator('#focus').click();
  await frames();
  const {label,width}=await inspect(name);
  await page.screenshot({path:'test-results/screenshots/focus-'+name.toLowerCase()+'.png',fullPage:true});
  const canvas=page.locator('#viewport canvas');
  await canvas.hover();
  await page.mouse.wheel(0,-500);
  await frames();
  // At close range the selected label is either the same size or hidden.
  if(await label.isVisible()){
   const zoomed=await inspect(name);
   expect(zoomed.width).toBe(width);
  }
  await page.locator('#overview').click();
  await frames();
 }
 await page.locator('#fleet').getByRole('button',{name:'Explorer'}).click();
 await frames();
 await inspect('Explorer');
 await page.locator('#step').click();
 await expect(page.locator('#tick')).toHaveText('0001');
 await frames();
 await inspect('Explorer');
 await page.locator('#overview').click();
 await page.locator('#scenario').selectOption('aster');
 await expect(layer.locator('.scene-label')).toHaveCount(5);
 await expect(layer.locator('.scene-label').filter({hasText:/^Earth$/})).toHaveCount(0);
});
