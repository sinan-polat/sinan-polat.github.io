import pyarrow.parquet as pq,os,re
out='/home/claude/src/tk'
for i in range(3):
    f=pq.ParquetFile(f'/home/claude/src/tashkeela/t{i}.parquet')
    for b in f.iter_batches(batch_size=4):
        for bk,tx in zip(b.column('book').to_pylist(),b.column('text').to_pylist()):
            name=re.sub(r'[ .]+$','',os.path.basename(bk)[:-4]).replace(' ','_')
            open(os.path.join(out,name+'.txt'),'w',encoding='utf-8').write(tx)
