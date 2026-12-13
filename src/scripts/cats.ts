// What we build: four open cards on wide screens, accordions on phones (all closed to start).
const cats = [...document.querySelectorAll<HTMLDetailsElement>('[data-cats] .cat')];
const wide = matchMedia('(min-width: 900px)');
const set = () => cats.forEach((c) => { c.open = wide.matches; });
set();
wide.addEventListener('change', set);
cats.forEach((c) => c.querySelector('summary')!.addEventListener('click', (e) => { if (wide.matches) e.preventDefault(); }));
