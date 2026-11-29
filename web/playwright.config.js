import {defineConfig} from '@playwright/test';
// The native server, from the repository root: VISUAL_SERVER is a compiled server (CI builds one with the
// pinned compiler); otherwise `nihil run` compiles it.
const port = 8760;
const server = process.env.VISUAL_SERVER || 'nihil run src/visual_server.nihil';
export default defineConfig({
  testDir:'./tests',workers:1,timeout:60000,
  use:{baseURL:`http://127.0.0.1:${port}`,headless:true,launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},screenshot:'only-on-failure'},
  webServer:{command:`${server} --port ${port}`,cwd:'..',url:`http://127.0.0.1:${port}/health`,timeout:120000,reuseExistingServer:false}
});
