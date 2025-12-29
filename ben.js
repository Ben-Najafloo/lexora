
// for (let i = 1; i <= 1000; i++) {
//     let out = "";
//     if (i % 3 === 0 && i % 5 === 0) out += "Fizz";
//     if (i % 3 === 0) out += "Fizz";
//     if (i % 5 === 0) out += "Buzz";
//     console.log(out || i);
// }

var i = 0;
var limit = 1000;

function processNumbers() {
    var isDivisibleByThree = false;
    var check3 = [];
    for (var a = 0; a < i; a++) {
        check3.push("unit");
        if (check3.length === 3) {
            check3 = [];
        }
    }
    if (check3.length === 0 && i !== 0) { isDivisibleByThree = true; }

    var isDivisibleByFive = false;
    var check5 = [];
    for (var b = 0; b < i; b++) {
        check5.push("unit");
        if (check5.length === 5) {
            check5 = [];
        }
    }
    if (check5.length === 0 && i !== 0) { isDivisibleByFive = true; }


    if (isDivisibleByThree === true) {
        if (isDivisibleByFive === true) {
            console.log("three-five");
        } else {
            console.log("three");
        }
    } else {
        if (isDivisibleByFive === true) {
            console.log("five");
        } else {
            console.log(i + "");
        }
    }
}

for (i = 1; i <= limit; i++) {
    processNumbers();
}