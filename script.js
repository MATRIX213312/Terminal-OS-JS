const input = document.getElementById("terminal-input");
const output = document.getElementById("output");

let history = [];
let historyIndex = 0;

// Фейковая файловая система
const fakeFS = {
    "C:": {
        "Users": {
            "User": {
                "Documents": {
                    "file1.txt": "",
                    "file2.txt": ""
                },
                "Pictures": {
                    "pic1.png": "",
                    "pic2.jpg": ""
                },
                "Downloads": {
                    "setup.exe": "",
                    "notes.docx": ""
                },
                "script.js": "",
                "readme.txt": ""
            }
        }
    }
};

// Функция dir /s
function dirS(path = fakeFS["C:"]) {
    let outputText = "";
    function traverse(folder, prefix) {
        for (const key in folder) {
            if (typeof folder[key] === "object") {
                outputText += `${prefix}${key}\n`;
                traverse(folder[key], prefix + "  ");
            } else {
                outputText += `${prefix}${key}\n`;
            }
        }
    }
    traverse(path, "");
    return outputText;
}

// Фейковые сетевые команды
function fakePing(host) {
    let result = "";
    for (let i = 0; i < 4; i++) {
        result += `Ответ от ${host}: число байт=32 время=${Math.floor(Math.random() * 50 + 1)}мс TTL=128\n`;
    }
    result += `Статистика Ping для ${host}:\n    Пакетов: отправлено = 4, получено = 4, потеряно = 0 (0% потерь)\n`;
    return result;
}

function fakeIpconfig() {
    return `Windows IP Configuration\n\nEthernet adapter Ethernet:\n   Connection-specific DNS Suffix  . :\n   IPv4 Address. . . . . . . . . . . : 192.168.1.${Math.floor(Math.random() * 255)}\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.168.1.1`;
}

// Команды
const commands = {
    help: "Список команд: help, dir, dir /s, cls, echo, date, whoami, ping, ipconfig",
    "dir": () => Object.keys(fakeFS["C:"]["Users"]["User"]).join("\n"),
    "dir /s": () => dirS(),
    cls: () => { output.innerHTML = ""; return ""; },
    echo: (args) => args.join(" "),
    date: () => new Date().toString(),
    whoami: "User",
    ping: (args) => args.length ? fakePing(args[0]) : "Использование: ping <host>",
    ipconfig: fakeIpconfig
};

// Построчная печать
function printLine(text) {
    return new Promise((resolve) => {
        let i = 0;
        function printChar() {
            if (i < text.length) {
                output.innerHTML += text[i];
                i++;
                output.scrollTop = output.scrollHeight;
                setTimeout(printChar, 5);
            } else {
                output.innerHTML += "\n";
                output.scrollTop = output.scrollHeight;
                resolve();
            }
        }
        printChar();
    });
}

// Обработка ввода
input.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
        const value = input.value.trim();
        if (!value) return;

        history.push(value);
        historyIndex = history.length;

        const args = value.split(" ");
        const cmd = args.shift().toLowerCase();

        await printLine(`C:\\Users\\User> ${value}`);

        let result = "";
        if (commands[cmd]) {
            result = typeof commands[cmd] === "function" ? commands[cmd](args) : commands[cmd];
        } else {
            result = `'${cmd}' не является внутренней или внешней командой.`;
        }

        await printLine(result);
        input.value = "";
    } else if (e.key === "ArrowUp") {
        if (historyIndex > 0) historyIndex--;
        input.value = history[historyIndex] || "";
    } else if (e.key === "ArrowDown") {
        if (historyIndex < history.length - 1) historyIndex++;
        input.value = history[historyIndex] || "";
    }
});