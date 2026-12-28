// Old addresses such as index.html#02 opened a lecture in a sheet
const id = location.hash.slice(1);
const old = /^\d\d$/.test(id) && document.querySelector(`.toc a[href="lectures/${id}.html"]`);
if (old) location.replace(old.href);
