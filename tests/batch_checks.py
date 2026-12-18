from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import json, sys, unittest, subprocess as sp
sys.path.insert(0,'scripts')
import batch
from showcase import generate,shorts,save

class Queue(unittest.TestCase):
    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.job={'id':'rain','pipeline':'motion','scene':12}

    def test_contract(self):
        for bad in [dict(id='../bad'),dict(id='-h'),dict(scene=True),dict(scene=13),dict(formats=['3:2']),
                    dict(mode='final'),dict(settings={'zoom':500}),dict(pipeline='shell')]:
            with self.assertRaises(ValueError):batch.validate({'jobs':[self.job|bad]})
        with self.assertRaises(ValueError):batch.validate({'jobs':[self.job]*2})

    def test_demo(self):
        batch.copy_project(self.root)
        jobs=generate(self.root,34)+shorts(self.root,34)
        self.assertEqual(len(batch.validate({'jobs':jobs})),13)
        ids=[j['id'] for j in jobs[:7]]
        sp.run(['node','--input-type=module','-e',"""
        import {loadEpisode} from './pipelines/remotion/compiler.mjs';
        import {series} from './pipelines/director/series.mjs';
        import {inspect} from './scripts/script-audit.mjs';
        import assert from 'node:assert/strict';
        let kinds=new Set(),actions=new Set();
        for(const id of process.argv.slice(1)){
          const t=loadEpisode(id);
          assert.deepEqual(inspect(t).warnings,[]);
          if(id==='demo-latency'){
            assert.equal(t.meta.staging,'chart_leap');
            const old={...t,meta:{...t.meta,staging:undefined}};
            assert.ok(inspect(old).warnings.some(w=>w.code==='host'&&w.start<=116&&w.end>=116));
          }
          Object.values(t.objects).forEach(o=>kinds.add(o.type));
          t.events.forEach(e=>actions.add(e.name));
        }
        assert.equal(kinds.size,7);
        for(const a of ['press_play','pause_frame','zoom_out','pan_to','sit_on','circle_highlight'])assert(actions.has(a));
        for(const id of ['demo-pairs','demo-planet']){
          const p=series(id),f=92,a=p.renderFrame(f);
          p.renderFrame(3);
          assert.equal(p.renderFrame(f),a);
          assert.throws(()=>p.renderFrame(p.story.duration*60));
        }
        """,*ids],cwd=self.root,check=True)
        story=self.root/'episodes/demo-pairs/story.json'
        j=batch.load(story)
        j['shots'][0]['anchor']=21
        save(story,j)
        self.assertNotEqual(sp.run(['node','pipelines/director/series.mjs','demo-pairs'],cwd=self.root,stderr=sp.DEVNULL).returncode,0)

    def test_director(self):
        batch.copy_project(self.root)
        batch.run(self.root,'node','scripts/episode-new.mjs','mau','--pipeline=director',
                  '--voice=public/episodes/01-ep01-short/vo.wav','--words=episodes/01-ep01-short/word_timestamps.json')
        batch.run(self.root,'python3','pipelines/director/build.py','--episode','03-mau','--validate-only')
        p=self.root/'episodes/03-mau/story.json'
        j=batch.load(p)
        self.assertGreater(len(j['shots']),1)
        j['shots'][0].update(layout='bars',values=[3,8],labels=['X','Y'])
        save(p,j)
        batch.run(self.root,'node','pipelines/director/series.mjs','03-mau')

    def test_resume(self):
        out=self.root/'review'
        out.mkdir()
        jobs=[self.job,self.job|dict(id='train',scene=4)]
        def deliver(root,job,src,stage):
            stage.mkdir()
            movie=stage/'film.mp4'
            movie.write_bytes(b'fixture')
            save(stage/'film.qa.json',dict(status='PASS',sha256=batch.digest(movie)))
            result=dict(job,status='PASS',files={p.name:batch.digest(p) for p in stage.iterdir()})
            save(stage/'result.json',result)
            return result
        with patch.object(batch,'SOURCES',[]),patch.object(batch,'review'),patch.object(batch,'deliver',deliver),patch.object(batch,'render') as render:
            render.side_effect=[ValueError('interrupted'),None]
            self.assertFalse(batch.queue(self.root,out,jobs))
            self.assertFalse((out/'rain').exists())
            self.assertTrue((out/'train').exists())
            render.reset_mock();render.side_effect=None
            self.assertTrue(batch.queue(self.root,out,jobs,resume=True))
            render.assert_called_once_with(self.root,jobs[0])
            (out/'rain/film.mp4').write_bytes(b'changed')
            self.assertFalse(batch.queue(self.root,out,jobs,resume=True))
            self.assertEqual((out/'rain/film.mp4').read_bytes(),b'changed')
            with self.assertRaises(ValueError):batch.queue(self.root,out,jobs[::-1],resume=True)

    def test_subtitles(self):
        self.assertEqual(batch.stamp(59.9999),'00:01:00,000')
        words=[dict(text=str(i),start_s=i*.2,dur_s=.2) for i in range(9)]
        self.assertIn('2\n00:00:01,400 --> 00:00:01,800',batch.subtitles(words))

if __name__=='__main__':unittest.main()
