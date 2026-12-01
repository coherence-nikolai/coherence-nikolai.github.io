/* Historic links still arrive at the same destination in the focused collection. */
const collectionAnchors = new Set(['places', 'practice-hall', 'quiet-garden', 'workshop', 'observatory', 'stories', 'apps', 'tone-apps', 'sota-family', 'study-support', 'experiments', 'other-work', 'welcome', 'labs', 'tone-comics', 'neurodivergent-support', 'return']);
function followHistoricAnchor() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  if (collectionAnchors.has(id)) location.replace(`/collection/#${id === 'places' ? 'practice-hall' : id}`);
}
followHistoricAnchor();
addEventListener('hashchange', followHistoricAnchor);

// Keep enlarged copy away from the bright sky. The full painting remains visible.
const landing=document.querySelector('.house-landing');
const invitation=document.querySelector('.house-landing-invitation');
const artwork=document.querySelector('.house-horizon-art');
if(landing&&invitation&&artwork){
  let signature='';
  function fitInvitation(){
    const key=`${innerWidth}:${getComputedStyle(document.documentElement).fontSize}:${artwork.clientWidth}`;
    if(key===signature)return;
    signature=key;
    if(innerWidth<=900){landing.dataset.copyLayout='stacked';return;}
    landing.dataset.copyLayout='overlay';
    const required=invitation.getBoundingClientRect().height;
    if(required>artwork.getBoundingClientRect().height*.62)landing.dataset.copyLayout='stacked';
  }
  const sizes=new ResizeObserver(fitInvitation);
  sizes.observe(invitation);sizes.observe(artwork);
  addEventListener('resize',fitInvitation,{passive:true});
  document.fonts.ready.then(()=>{signature='';fitInvitation();});
  fitInvitation();
}
