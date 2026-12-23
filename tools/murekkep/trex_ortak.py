import sys,numpy as np
sys.path.insert(0,r'C:\Users\gktgk\AppData\Local\Temp\claude\bcbb18b75291b379\023091a0-ddeb-40f4-93c0-92dd0f71414e\scratchpad\dino')
from glb import oku,yaz
S=r'C:\Users\gktgk\AppData\Local\Temp\claude\bcbb18b75291b379\023091a0-ddeb-40f4-93c0-92dd0f71414e\scratchpad\dino\trexm'
def al(g,i):
    a=g.json['accessors'][i];v=g.json['bufferViews'][a['bufferView']]
    T={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0); assert v.get('byteStride') in (None,n*np.dtype(T).itemsize)
    return np.frombuffer(bytes(g.bin[o:o+a['count']*n*np.dtype(T).itemsize]),T).reshape(a['count'],n).copy()
def koy(g,i,arr):
    a=g.json['accessors'][i];v=g.json['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    b=np.ascontiguousarray(arr).astype({5126:np.float32,5121:np.uint8}[a['componentType']]).tobytes();g.bin[o:o+len(b)]=b
    if 'min' in a: a['min']=arr.min(0).astype(float).tolist();a['max']=arr.max(0).astype(float).tolist()
def parcalar(P,I):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _,w=np.unique(np.round(P,4),axis=0,return_inverse=True);w=w.ravel();t=w[I]
    n=w.max()+1;e=np.concatenate([t[:,[0,1]],t[:,[1,2]]])
    _,L=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False);return L[w]
