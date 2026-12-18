import {test} from 'node:test';
import {execFileSync} from 'node:child_process';

for(const name of ['contract','demo','director','resume','subtitles']){
  test('Production queue · '+name,()=>{
    execFileSync('python3',['tests/batch_checks.py','Queue.test_'+name],{stdio:'inherit'});
  });
}
