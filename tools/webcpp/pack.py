# builds one small library file: compiler headers + C++ library with exceptions and threads
import tarfile, sys, io, re
yo, sysr, rt, out = sys.argv[1:]
T='wasm32-wasip1-threads'; files={}
for m in (t:=tarfile.open(yo)):
    n=m.name.lstrip('./')
    if m.isfile() and not re.match(r'include/(c\+\+|wasm32-|cuda|openmp|llvm_|hlsl|opencl|ppc|zos|orc)|lib/|share', n): 
        if '/' in n[8:] or not re.search(r'(intrin|arm|altivec|avx|amx|riscv|x86|neon|cuda|opencl|hlsl|sse|hvx|hexagon|vec|mma|sve|sme|s390|gpu|ptx)', n): files[n]=t.extractfile(m).read()
import os
def add(src, dst, skip=None):
    for d,_,fs in os.walk(src):
        for f in fs:
            p=os.path.join(d,f); r=os.path.relpath(p,src).replace('\\','/')
            if skip and re.search(skip,r): continue
            files[dst+r]=open(p,'rb').read()
I=f'{sysr}/include/{T}'; L=f'{sysr}/lib/{T}'
add(f'{I}/eh/c++', 'include/c++/', r'__cxx03|/experimental/')
add(I, f'include/{T}/', r'^(eh|noeh)/')
add(L, f'lib/{T}/', r'^(eh|noeh)/|emulated|printscan|experimental|modules|\.so$')
add(f'{L}/eh', f'lib/{T}/', r'experimental|modules')
add(f'{rt}/wasm32-unknown-wasip1-threads', 'lib/wasm32-unknown-wasip1-threads/')
dirs=set()
class Dir(tarfile.TarInfo):
    def get_info(self):
        i=super().get_info(); i['name']=i['name'].rstrip('/'); return i
with tarfile.open(out,'w',format=tarfile.USTAR_FORMAT) as o:
    for n in sorted(files):
        ps=n.split('/')[:-1]
        for i in range(1,len(ps)+1):
            d='/'.join(ps[:i])
            if d not in dirs:
                dirs.add(d); ti=Dir(d); ti.type=tarfile.DIRTYPE; o.addfile(ti)
        ti=tarfile.TarInfo(n); ti.size=len(files[n]); o.addfile(ti, io.BytesIO(files[n]))
print(len(files),'files',sum(map(len,files.values())))
