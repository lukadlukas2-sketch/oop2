import {
    Bank,SavingsAccount,CurrentAccount,InsufficientFundsError,InvalidAmountError

} from "./src/index.ts";
const bank = new Bank();
const Loka=new SavingsAccount("Loka",10000,"1234",0.06);
const Ahmed=new CurrentAccount("Ahmed",20000,"0123",5000);
bank.openAccount(Loka);
bank.openAccount(Ahmed);
console.log(
    `Opened ${Loka.accountNumber} for Loka (Savings, 10,000 EGP)`
);

console.log(
    `Opened ${Ahmed.accountNumber} for Ahmed (Current, 2,000 EGP, overdraft 5,000)`
);

try {
    bank.transfer(
        Loka.accountNumber,
        Ahmed.accountNumber,
        1500,
        "1234"
    );

    console.log("Transfer 1,500 EGP: done");
} catch (error) {
    if (error instanceof InsufficientFundsError) {
        console.log("Insufficient Funds:", error.message);
    } else if (error instanceof InvalidAmountError) {
        console.log("Invalid Amount:", error.message);
    } else {
        console.log("Error:", error);
    }
}
try {
    Ahmed.withdraw(6000, "5678");
    console.log("Ahmed withdrew 6,000 EGP");
} catch (error) {
    if (error instanceof InsufficientFundsError) {
        console.log("Insufficient Funds:", error.message);
    } else if (error instanceof InvalidAmountError) {
        console.log("Invalid Amount:", error.message);
    } else {
        console.log("Error:", error);
    }
}
try {
    Loka.deposit(-500);
} catch (error) {
    if (error instanceof InvalidAmountError) {
        console.log("Invalid Amount:", error.message);
    }
}
try {
    Loka.addMonthlyInterest();
    console.log("Loka monthly interest added");
} catch (error) {
    console.log("Error:", error);
}
console.log("Total Deposits:", bank.getTotalDeposits());
console.log("Loka History:", Loka.getHistory());
console.log("Ahmed History:", Ahmed.getHistory());