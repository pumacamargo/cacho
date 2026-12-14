import json, sys
import smbclient, spnego
native = spnego.client
def ntlm(*a, **kw):
    kw['options'] = kw.get('options', spnego.NegotiateOptions.none) | spnego.NegotiateOptions.use_ntlm
    return native(*a, **kw)
spnego.client = ntlm
creds = json.loads(sys.stdin.readline())
smbclient.register_session('100.91.254.118', username=creds['username'], password=creds['password'],
                           encrypt=True, auth_protocol='ntlm', connection_timeout=30)
NAS = r'\\100.91.254.118\Projects\Tiktok\Learning\gerardoSantiago_course'
print('AUTH OK')
for sub in ['05ManualDelCreador', '06ElCreadorTop']:
    p = NAS + r'\pi_videos\\' + sub
    print(sub, 'src:', [e.name for e in smbclient.scandir(p)])
    d = NAS + r'\transcripcion_pi\\' + sub
    print(sub, 'dst_existe:', smbclient.path.exists(d))
ses = NAS + r'\pi_videos\SesionesGrabadas'
print('sesiones:', len([e for e in smbclient.scandir(ses) if not e.is_dir()]))
print('dst_ses_existe:', smbclient.path.exists(NAS + r'\transcripcion_pi\SesionesGrabadas'))
print('transcripcion_pi raiz:', [e.name for e in smbclient.scandir(NAS + r'\transcripcion_pi')])
