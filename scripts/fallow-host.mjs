// Render the same React SVG as Remotion without starting a browser or touching a master.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const require=createRequire(import.meta.url);
const bin=require.resolve('esbuild/bin/esbuild',{paths:['node_modules/.pnpm','.']});
function loadHost(){
  mkdirSync('.cache',{recursive:true});
  const dir=mkdtempSync(resolve('.cache/host-'));
  try{
    const file=resolve(dir,'host.cjs');
    execFileSync(bin,['pipelines/remotion/Host.tsx','--bundle','--platform=node','--external:react',
      '--log-level=error','--outfile='+file],{stdio:'inherit'});
    return require(file).Host;
  }finally{rmSync(dir,{recursive:true,force:true});}
}
const Host=loadHost();
export const drawHost=(v,f)=>renderToStaticMarkup(createElement(Host,{v,f}));
