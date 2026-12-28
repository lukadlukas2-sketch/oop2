 export class InsufficientFundsError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InsufficientFundsError";
    }
}

export class InvalidAmountError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InvalidAmountError";
    }
}
export class BankAccount {
    static nextAccountNumber: number = 1001;

    readonly accountNumber: string;
    protected balance: number;
    public owner: string;

    #pin: string;

    private transactions: string[] = [];

    constructor(owner: string, initialBalance: number, pin: string) {
        if (initialBalance < 0) {
            throw new InvalidAmountError("Initial balance cannot be negative");
        }

        this.accountNumber = `EG-${BankAccount.nextAccountNumber++}`;
        this.owner = owner;
        this.balance = initialBalance;
        this.#pin = pin;
    }

    verifyPin(pin: string): boolean {
        return this.#pin === pin;
    }

    getHistory(): string[] {
        return [...this.transactions];
    }

    protected log(message: string): void {
        this.transactions.push(message);
    }

    deposit(amount: number): void {
        if (amount <= 0) {
            throw new InvalidAmountError("Amount must be greater than zero");
        }

        this.balance += amount;
        this.log(`Deposited ${amount} EGP`);
    }

    withdraw(amount: number, pin: string): void {
        if (amount <= 0) {
            throw new InvalidAmountError("Amount must be greater than zero");
        }

        if (!this.verifyPin(pin)) {
            throw new Error("Incorrect PIN");
        }

        if (amount > this.balance) {
            throw new InsufficientFundsError("Insufficient balance");
        }

        this.balance -= amount;
        this.log(`Withdrawn ${amount} EGP`);
    }
}

export class SavingsAccount extends BankAccount {
    private withdrawalsThisMonth: number = 0;
    private currentMonth: number = new Date().getMonth();
    private currentYear: number = new Date().getFullYear();
    public interestRate: number;

    constructor(
        owner: string,
        initialBalance: number,
        pin: string,
        interestRate: number ,
    ) {
        super(owner, initialBalance, pin);
        this.interestRate = interestRate;
    }

    addMonthlyInterest(): void {
        const interest = this.balance * this.interestRate / 12;
        this.balance += interest;
        this.log(`Monthly interest added: ${interest} EGP`);
    }

    override withdraw(amount: number, pin: string): void {
        const now = new Date();

        if (
            now.getMonth() !== this.currentMonth || now.getFullYear() !== this.currentYear) {
            this.withdrawalsThisMonth = 0;
            this.currentMonth = now.getMonth();
            this.currentYear = now.getFullYear();
        }

        if (this.withdrawalsThisMonth >= 3) {
            throw new Error("Monthly withdrawal limit reached");
        }

        super.withdraw(amount, pin);
        this.withdrawalsThisMonth++;
    }
}
export class CurrentAccount extends BankAccount {
    public overdraftLimit: number;
    constructor(
        owner: string,
        initialBalance: number,
        pin: string,
       overdraftLimit: number,
    ) {
        super(owner, initialBalance, pin);
        this.overdraftLimit = overdraftLimit;
    }

    override withdraw(amount: number, pin: string): void {
        if (amount <= 0) {
            throw new InvalidAmountError("Amount must be greater than zero");
        }

        if (!this.verifyPin(pin)) {
            throw new Error("Incorrect PIN");
        }

        if (this.balance - amount < -this.overdraftLimit) {
            throw new InsufficientFundsError("Overdraft limit exceeded");
        }

        this.balance -= amount;
        this.log(`Withdrawn ${amount} EGP`);
    }
}
export class Bank {
    private accounts: BankAccount[] = [];

    openAccount(account: BankAccount): void {
        this.accounts.push(account);
    }

    transfer(
        fromNo: string,
        toNo: string,
        amount: number,
        pin: string
    ): void {
        const from = this.accounts.find(
            account => account.accountNumber === fromNo
        );

        const to = this.accounts.find(
            account => account.accountNumber === toNo
        );

        if (!from || !to) {
            throw new Error("Account not found");
        }

        from.withdraw(amount, pin);
        to.deposit(amount);
    }

    getTotalDeposits(): number {
        return this.accounts.reduce(
            (total, account) => total + account["balance"],
            0
        );
    }
}