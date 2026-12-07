
(function () 
{
  "use strict";

  const form = document.getElementById("kontaktu-forma");
  if (!form) return;

  const submitBtn = document.getElementById("siusti-mygtukas");
  const clearBtn = document.getElementById("isvalyti-mygtukas");
  const resultsBox = document.getElementById("rezultatai");

  const fieldIds = 
  [
    "vardas", "pavarde", "el-pastas", "telefonas", "adresas",
    "klausimas1", "klausimas2", "klausimas3"
  ];

  const fields = {};
  fieldIds.forEach(function (id) 
  {
    fields[id] = document.getElementById(id);
  });

  const lettersOnly = /^\p{L}+$/u;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phonePattern = /^\+370 6\d{2} \d{5}$/;

  function validateRating(value) 
  {
    if (value === "") return "Įveskite įvertinimą.";
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 10) 
    {
      return "Įvertinimas turi būti sveikas skaičius nuo 1 iki 10.";
    }
    return "";
  }

  const validators = 
  {
    "vardas": function (v) 
    {
      if (v === "") return "Įveskite vardą.";
      if (!lettersOnly.test(v)) return "Vardą gali sudaryti tik raidės.";
      return "";
    },
    "pavarde": function (v) 
    {
      if (v === "") return "Įveskite pavardę.";
      if (!lettersOnly.test(v)) return "Pavardę gali sudaryti tik raidės.";
      return "";
    },
    "el-pastas": function (v) 
    {
      if (v === "") return "Įveskite el. pašto adresą.";
      if (!emailPattern.test(v)) return "Neteisingas el. pašto formatas (pvz., vardas@pastas.lt).";
      return "";
    },
    "telefonas": function (v) 
    {
      if (v === "") return "Įveskite telefono numerį.";
      if (!phonePattern.test(v)) return "Numeris turi būti formatu +370 6xx xxxxx.";
      return "";
    },
    "adresas": function (v) 
    {
      return v === "" ? "Įveskite adresą." : "";
    },
    "klausimas1": validateRating,
    "klausimas2": validateRating,
    "klausimas3": validateRating
  };

  function showError(id, message) 
  {
    const input = fields[id];
    const errorBox = document.getElementById(id + "-klaida");
    errorBox.textContent = message;
    input.classList.toggle("input-error", message !== "");
    input.classList.toggle("input-ok", message === "" && input.value !== "");
    input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  }

  function validateField(id) 
  {
    const message = validators[id](fields[id].value.trim());
    showError(id, message);
    return message === "";
  }

  function updateSubmitState() 
  {
    const allValid = fieldIds.every(function (id) 
    {
      return validators[id](fields[id].value.trim()) === "";
    });
    submitBtn.disabled = !allValid;
  }

  function formatPhone(raw, deleting) 
  {
    let digits = raw.replace(/\D/g, "");
    if (digits === "") return "";

    if (digits.length < 3 && "370".startsWith(digits)) return "+" + digits;

    if (digits.startsWith("370")) digits = digits.slice(3);
    else if (digits.startsWith("8")) digits = digits.slice(1);

    digits = digits.slice(0, 8);

    if (digits === "" && deleting) return "";

    let result = "+370 " + digits.slice(0, 3);
    if (digits.length > 3) result += " " + digits.slice(3);
    return result;
  }

  fieldIds.forEach(function (id) {
    const input = fields[id];

    input.addEventListener("input", function (event) 
    {
      if (id === "vardas" || id === "pavarde")
        {
          input.value = input.value.replace(/[^\p{L}]/gu, "");
        }
        if (id.startsWith("klausimas") && input.value !== "" && validateRating(input.value) !== "")
          {
            input.value = "";
          }
      if (id === "telefonas") 
      {
        const deleting = Boolean(event.inputType) && event.inputType.indexOf("delete") === 0;
        input.value = formatPhone(input.value, deleting);
      }
      validateField(id);
      updateSubmitState();
    });

    input.addEventListener("blur", function () 
    {
      validateField(id);
    });
  });

  function addLine(label, value) 
  {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value));
    resultsBox.appendChild(p);
  }

  function renderResults(data, average) 
  {
    resultsBox.textContent = "";

    addLine("Vardas", data.vardas);
    addLine("Pavardė", data.pavarde);
    addLine("El. paštas", data.elPastas);
    addLine("Tel. Numeris", data.telefonas);
    addLine("Adresas", data.adresas);
    addLine("1 klausimo įvertinimas", String(data.vertinimai.klausimas1));
    addLine("2 klausimo įvertinimas", String(data.vertinimai.klausimas2));
    addLine("3 klausimo įvertinimas", String(data.vertinimai.klausimas3));

    const avg = document.createElement("p");
    avg.className = "vidurkis";
    avg.textContent = data.vardas + " " + data.pavarde + ": " + average.toFixed(2);
    resultsBox.appendChild(avg);

    resultsBox.hidden = false;
  }

  form.addEventListener("submit", function (event) 
  {
    event.preventDefault();

    const allValid = fieldIds.map(validateField).every(Boolean);
    if (!allValid) 
    {
      submitBtn.disabled = true;
      return;
    }

    const data = 
    {
      vardas: fields["vardas"].value.trim(),
      pavarde: fields["pavarde"].value.trim(),
      elPastas: fields["el-pastas"].value.trim(),
      telefonas: fields["telefonas"].value.trim(),
      adresas: fields["adresas"].value.trim(),
      vertinimai: 
      {
        klausimas1: Number(fields["klausimas1"].value),
        klausimas2: Number(fields["klausimas2"].value),
        klausimas3: Number(fields["klausimas3"].value)
      }
    };

    console.log(data);

    const average =
      (data.vertinimai.klausimas1 + data.vertinimai.klausimas2 + data.vertinimai.klausimas3) / 3;

    renderResults(data, average);
  });

  clearBtn.addEventListener("click", function () 
  {
    form.reset();
    fieldIds.forEach(function (id) 
    { 
      showError(id, "");
    });
    resultsBox.textContent = "";
    resultsBox.hidden = true;
    submitBtn.disabled = true;
  });

  updateSubmitState();
})();