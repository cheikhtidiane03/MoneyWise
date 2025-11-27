import React, { useState } from 'react';
import '../../styles/modal.css';

const AddTransactionModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({
    date: "",
    description: "",
    amount: "",
    category: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = () => {
    fetch("http://localhost:8000/api/transactions/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then((data) => {
        onSave(data);
      })
      .catch(() => alert("Erreur lors de l'ajout"));
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        {/* Bouton fermer */}
        <button className="modal-close" onClick={onClose}>×</button>

        <h3>Ajouter une transaction</h3>

        <input type="date" name="date" value={form.date} onChange={handleChange} />
        <input type="text" name="description" placeholder="Description" onChange={handleChange} />
        <input type="number" name="amount" placeholder="Montant" onChange={handleChange} />

        <select name="category" onChange={handleChange}>
          <option value="">Choisir une catégorie</option>
          <option value="Courses">Courses</option>
          <option value="Revenu">Revenu</option>
          <option value="Télécom">Télécom</option>
        </select>

        <div className="modal-actions">
          <button className="btn-primary" onClick={submit}>Ajouter</button>
          <button className="btn-secondary" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>
  );
};

export default AddTransactionModal;
