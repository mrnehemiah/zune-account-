(function(){
  const URL="https://rpkogiieegqgxqbzwxwo.supabase.co";
  const KEY="sb_publishable_2TEqZv-NBM9n5knU46ngqA_wqO3V1uf";
  if(!window.supabase||!window.supabase.createClient)return;
  const client=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const style=document.createElement("style");style.id="zune-account-preference-theme";
  style.textContent="body.zune-theme-dark{background:#101a15!important;color:#edf7f0!important}body.zune-theme-dark header,body.zune-theme-dark .topbar,body.zune-theme-dark .settings-group,body.zune-theme-dark .setting,body.zune-theme-dark .account-details,body.zune-theme-dark .menu-item,body.zune-theme-dark .privacy-card,body.zune-theme-dark .note{background:#19251e!important;color:#edf7f0!important;border-color:#2b3b31!important}body.zune-theme-dark p,body.zune-theme-dark .detail-label,body.zune-theme-dark .setting-info p,body.zune-theme-dark .menu-text p{color:#a7b7ac!important}";
  document.head.appendChild(style);
  client.auth.getUser().then(async({data,error})=>{
    if(error||!data.user)return;
    const [p,l]=await Promise.all([
      client.from("privacy_preferences").select("preferences").eq("user_id",data.user.id).maybeSingle(),
      client.from("notification_user_locales").select("locale").eq("user_id",data.user.id).maybeSingle()
    ]);
    if(p.error||l.error)return;
    const prefs=p.data?.preferences?.account_preferences||{};
    const theme=prefs.theme||"system";
    const dark=theme==="dark"||(theme==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.body.classList.toggle("zune-theme-dark",!!dark);
    const locale=l.data?.locale||"sw";
    document.documentElement.lang=locale;
    window.ZUNEAccountPreferences={language:locale,theme,timezone:prefs.timezone||"Africa/Dar_es_Salaam"};
  }).catch(()=>{});
})();