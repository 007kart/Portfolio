(function () {
  "use strict";

  var svg = document.getElementById("tenant-svg");
  var note = document.getElementById("tenant-note");
  var defaultNote = note ? note.textContent : "";
  var names = { a: "Company A", b: "Company B", c: "Company C" };
  var picked = null;

  function setPick(key) {
    picked = key;
    svg.classList.remove("has-pick", "pick-a", "pick-b", "pick-c");
    var buttons = svg.querySelectorAll(".company");
    Array.prototype.forEach.call(buttons, function (g) {
      g.setAttribute("aria-pressed", String(g.getAttribute("data-t") === key));
    });
    if (key) {
      svg.classList.add("has-pick", "pick-" + key);
      note.textContent = names[key] + " only reads and writes Database " + key.toUpperCase() +
        ". Another company's users can never reach it.";
    } else {
      note.textContent = defaultNote;
    }
  }

  if (svg && note) {
    Array.prototype.forEach.call(svg.querySelectorAll(".company"), function (g) {
      var key = g.getAttribute("data-t");
      g.addEventListener("click", function () { setPick(picked === key ? null : key); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setPick(picked === key ? null : key);
        }
      });
    });
  }

  var copyBtn = document.querySelector(".copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-copy");
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = old; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { copyBtn.textContent = "Select and copy"; });
      } else {
        copyBtn.textContent = "Select and copy";
      }
    });
  }
})();
