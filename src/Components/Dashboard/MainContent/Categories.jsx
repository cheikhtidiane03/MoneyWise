import React, { useEffect, useState } from 'react';
import AddCategoryModal from '../../categories/AddCategoryModal';
import '../../../styles/categories.css';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Charger les catégories depuis l’API
  useEffect(() => {
    fetch("http://localhost:8000/api/categories/")
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(() => console.log("Erreur de chargement"));
  }, []);

  // Ajouter une catégorie
  const addCategory = (newCategory) => {
    setCategories([newCategory, ...categories]);
    setShowModal(false);
  };

  // Supprimer une catégorie
  const deleteCategory = (id) => {
    fetch(`http://localhost:8000/api/categories/${id}/`, {
      method: "DELETE"
    })
      .then(() => setCategories(categories.filter(c => c.id !== id)))
      .catch(() => alert("Erreur lors de la suppression"));
  };

  return (
    <div className="categories-page">
      <h2 className="categories-title">Catégories</h2>

      <div className="categories-actions">
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Ajouter une catégorie
        </button>
      </div>

      <div className="categories-list">
        {categories.length === 0 ? (
          <p className="categories-empty">Aucune catégorie pour le moment.</p>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="category-row">
              <span>{cat.name}</span>
              <button className="btn-secondary" onClick={() => deleteCategory(cat.id)}>Supprimer</button>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <AddCategoryModal 
          onClose={() => setShowModal(false)} 
          onSave={addCategory} 
        />
      )}
    </div>
  );
};

export default Categories;
