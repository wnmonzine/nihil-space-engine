import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./tests',workers:1,timeout:60000,
  use:{baseURL:'http://127.0.0.1:8740',headless:true,launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},screenshot:'only-on-failure'},
  webServer:{command:'python3 ../visual_engine.py',url:'http://127.0.0.1:8740/health',timeout:120000,reuseExistingServer:false}
});
