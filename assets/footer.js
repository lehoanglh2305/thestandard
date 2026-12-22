/* Footer language: follows the page's <html lang>, set by each page's own switch. */
(function(){
  var root = document.documentElement;
  function apply(){
    var en = (root.lang || "vi").toLowerCase().indexOf("en") === 0;
    document.querySelectorAll("footer.sf [data-fvi]").forEach(function(el){
      el.textContent = en ? el.getAttribute("data-fen") : el.getAttribute("data-fvi");
    });
    document.querySelectorAll("footer.sf [data-fvl]").forEach(function(el){
      el.setAttribute("aria-label", en ? el.getAttribute("data-fel") : el.getAttribute("data-fvl"));
    });
  }
  apply();
  /* the engraving loads only when the footer is about two screens away */
  document.querySelectorAll("footer.sf-eng").forEach(function(f){
    function on(){ f.classList.add("sf-on"); }
    if (!("IntersectionObserver" in window)) return on();
    var io = new IntersectionObserver(function(es){ if (es.some(function(e){ return e.isIntersecting; })) { on(); io.disconnect(); } }, {rootMargin:"1400px 0px"});
    io.observe(f); window.addEventListener("beforeprint", on);
  });
  if (window.MutationObserver) new MutationObserver(apply).observe(root, {attributes:true, attributeFilter:["lang"]});
})();
