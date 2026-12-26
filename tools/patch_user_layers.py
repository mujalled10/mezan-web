"""v134: surgical fixes inside the user's own layers (served from assets/www by the native injector).
usage: patch_user_layers.py <name> <bytes in> -> bytes out ; or as module: patch(name,data)"""
FIX={
 # mz-2143 et(): removed and re-inserted the «سفير ميزان» badge on every run -> its own MutationObserver
 # re-fired it every 120 ms forever on Settings for owner/ambassador accounts (8 DOM writes/s + 60 restyles/s).
 'assets/www/mz-2143.js':[('if(y&&y.parentNode.removeChild(y),t&&!d.querySelector(".mz119-contrib"))',
                          'if(!t&&y&&y.parentNode.removeChild(y),t&&!d.querySelector(".mz119-contrib"))')],
 # mz-2129 Rt(): hidden=true re-set on every island tick queues an attribute mutation each time
 'assets/www/mz-2129.js':[('u&&(u.hidden=!i);','u&&u.hidden!==!i&&(u.hidden=!i);')],
 # mz-2149 P(): forced the Arabic language label to the country name «المملكة العربية السعودية» every 2.5 s
 # (design 89499 shows «العربية»; our layer then wrote it back -> label flicker + DOM writes every 2.5 s)
 'assets/www/mz-2149.js':[('d&&d.textContent!==u("المملكة العربية السعودية","Saudi Arabia")&&d.textContent.indexOf("السعودية")<0&&(d.textContent=u("المملكة العربية السعودية","Saudi Arabia"))',
                          'd&&d.textContent!==u("العربية","Arabic")&&(d.textContent=u("العربية","Arabic"))'),
                         ('t.textContent.indexOf("السعودية")<0&&/العربية|Arabic/i.test(t.textContent)&&(t.textContent=u("المملكة العربية السعودية","Saudi Arabia"))',
                          't.textContent.indexOf("السعودية")>=0&&(t.textContent=u("العربية","Arabic"))')],
}
def patch(name,data):
    for a,b in FIX.get(name,[]):
        s=data.decode('utf8')
        if a not in s: raise SystemExit('PATCH MISSING in %s: %s'%(name,a[:60]))
        data=s.replace(a,b,1).encode('utf8')
    return data
if __name__=='__main__':
    import sys,os
    src,dst=sys.argv[1],sys.argv[2]
    for n in FIX:
        f=os.path.join(src,n[len('assets/www/'):]); open(os.path.join(dst,n[len('assets/www/'):]),'wb').write(patch(n,open(f,'rb').read())); print('patched',n)
