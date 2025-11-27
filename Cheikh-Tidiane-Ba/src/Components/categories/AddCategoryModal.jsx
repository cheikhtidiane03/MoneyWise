import React, { useState } from 'react';
import '../../styles/modal.css';

const AddCategoryModal = ({ onClose, onSave }) => {
  const [name, setName] = useState("");

  const submit = () => {
    fetch("http://localhost:8000/api/categories/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    })
      .then(res => res.json())
      .then(data => onSave(data))
      .catch(() => alert("Erreur lors de l'ajout"));
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        <h3>Ajouter une catégorie</h3>
        <input 
          type="text" 
          placeholder="Nom de la catégorie" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
        />
        <div className="modal-actions">
          <button className="btn-primary" onClick={submit}>Ajouter</button>
          <button className="btn-secondary" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>
  );
};

export default AddCategoryModal;
