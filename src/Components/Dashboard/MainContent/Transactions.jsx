import React, { useEffect, useState } from 'react';
import TransactionRow from '../../transactions/TransactionRow';
import AddTransactionModal from '../../transactions/AddTransactionModal';
import '../../../styles/transactions.css';

const Transactions = ({ user }) => {
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Recherche + Filtrage + Pagination
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Charger depuis l’API Django
  useEffect(() => {
    fetch("http://localhost:8000/api/transactions/")
      .then(res => res.json())
      .then(data => setTransactions(data))
      .catch(() => console.log("Erreur de chargement"));
  }, []);

  const filteredTransactions = transactions
    .filter(t =>
      t.description.toLowerCase().includes(search.toLowerCase())
    )
    .filter(t =>
      categoryFilter === "all" ? true : t.category === categoryFilter
    );

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const displayedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const exportCSV = () => {
    const header = "Date,Description,Catégorie,Montant\n";
    const rows = transactions
      .map(t => `${t.date},${t.description},${t.category},${t.amount}`)
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
  };

  const exportPDF = () => {
    window.print(); // Simple : imprime la page des transactions
  };

  return (
    <div className="transactions-page">
      <h2 className="transactions-title">Transactions</h2>

      {/* Actions */}
      <div className="transactions-actions">
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Ajouter une transaction
        </button>

        <button onClick={exportCSV} className="btn-secondary">Export CSV</button>
        <button onClick={exportPDF} className="btn-secondary">Export PDF</button>
      </div>

      {/* Recherche + Filtrage */}
      <div className="transactions-filters">
        <input
          type="text"
          placeholder="Recherche..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">Toutes catégories</option>
          <option value="Courses">Courses</option>
          <option value="Revenu">Revenu</option>
          <option value="Télécom">Télécom</option>
        </select>
      </div>

      {/* Tableau */}
      <div className="transactions-table">
        <div className="transactions-header">
          <span>Date</span>
          <span>Description</span>
          <span>Catégorie</span>
          <span>Montant</span>
        </div>

        <div className="transactions-body">
          {displayedTransactions.length === 0 ? (
            <p className="transactions-empty">Aucune transaction.</p>
          ) : (
            displayedTransactions.map((t) => (
              <TransactionRow key={t.id} transaction={t} />
            ))
          )}
        </div>
      </div>

      {/* Pagination */}
      <div className="pagination">
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            className={currentPage === i + 1 ? "active" : ""}
            onClick={() => setCurrentPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <AddTransactionModal
          onClose={() => setShowModal(false)}
          onSave={(newTransaction) => {
            setTransactions([newTransaction, ...transactions]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default Transactions;
