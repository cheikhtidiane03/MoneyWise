import React from 'react';
import '../../styles/transactions.css';

const TransactionRow = ({ transaction }) => {
  return (
    <div className="transaction-row">
      <span>{transaction.date}</span>
      <span>{transaction.description}</span>
      <span>{transaction.category}</span>

      <span className={transaction.amount < 0 ? "amount-negative" : "amount-positive"}>
        {transaction.amount.toLocaleString()} CFA
      </span>
    </div>
  );
};

export default TransactionRow;
