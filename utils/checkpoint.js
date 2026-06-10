const readline = require('readline');
const chalk = require('chalk');

function printTable(prospects) {
  console.log(chalk.bold('\n📋 Contacts ready to receive outreach:\n'));
  console.log(
    chalk.bold('  Name'.padEnd(25)) +
    chalk.bold('Title'.padEnd(30)) +
    chalk.bold('Company'.padEnd(25)) +
    chalk.bold('Email')
  );
  console.log('  ' + '─'.repeat(100));
  for (const p of prospects) {
    const name = `${p.firstName} ${p.lastName}`.padEnd(25);
    const title = (p.title || 'N/A').padEnd(30);
    const company = (p.company || 'N/A').padEnd(25);
    const email = p.email || 'N/A';
    console.log(`  ${name}${title}${company}${email}`);
  }
}

function askConfirmation(count) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question(
      chalk.yellow(`\n⚠️  About to send emails to ${count} contact(s). Proceed? (yes/no): `),
      (answer) => {
        rl.close();
        resolve(answer.trim().toLowerCase() === 'yes');
      }
    );
  });
}

module.exports = { printTable, askConfirmation };