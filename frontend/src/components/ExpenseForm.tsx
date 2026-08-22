/**
 * Form component for adding/editing expenses
 */

import React, { useState, useEffect } from "react";
import { ExpenseFormData } from "../types";
import { EXPENSE_CATEGORIES } from "../constants/categories";
import { TextField, SelectBox, Button } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";
import { Modal } from "../vibes/Modal";
import { createCategory, fetchCategories } from "../services/api";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

interface CategoryOptions {
  label: string;
  value: string;
}

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {
  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });

  const [category, setCategory] = useState<string>("");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOptions[]>([{ value: "", label: "" }]);

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  const selectCategoryStyle: React.CSSProperties = {
    display: "flex", 
    alignItems: "end", 
    gap: "8px"
  };

  const modalCategoryStyle: React.CSSProperties = {
    display: "flex", 
    flexDirection: "column", 
    gap: "14px"
  };

  const onAddCategory = async () => {
    const isCategoryExist = categoryOptions.find(c => c.label === category);

    if(isCategoryExist){
      alert("Category already exists.");
      return;
    };

    try {
      await createCategory(category);
      setIsCategoryModalOpen(false);
      setCategory("");
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    };
  };

  useEffect(() => {
    const getCategories = async () => {
      try {
        const response = await fetchCategories();
        setCategoryOptions(response.map(c => ({ value: c.name, label: c.name })));
      } catch (error) {
        console.error('Error fetching categories', error);
        throw error;
      };
    };

    getCategories();
  }, [isCategoryModalOpen]);

  return (
    <>
      {/* Modal for Category */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false); 
          setCategory("");
        }}
        title="Add Category"
      >
        <div style={modalCategoryStyle}>
          <TextField
            label="Enter Category Name"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            error={errors.category}
            fullWidth
          />
          <Button
            variant="primary"
            fullWidth
            onClick={() => category !== "" && onAddCategory()}
          >
            Add
          </Button>
        </div>
      </Modal>

      <form onSubmit={handleSubmit} style={formStyle}>
        <TextField
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={(e) => handleChange("amount", e.target.value)}
          error={errors.amount}
          fullWidth
          required
        />

        <TextField
          label="Description"
          type="text"
          placeholder="Enter description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          error={errors.description}
          fullWidth
          required
        />

        <div style={selectCategoryStyle}>
          <SelectBox
            label="Category"
            options={categoryOptions}
            value={formData.category}
            onChange={(e) => handleChange("category", e.target.value)}
            error={errors.category}
            fullWidth
            required
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => setIsCategoryModalOpen(true)}
          >
            +
          </Button>
        </div>

        <TextField
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          error={errors.date}
          fullWidth
          required
        />

        <div style={buttonGroupStyle}>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            fullWidth
          >
            {isSubmitting ? "Submitting..." : submitLabel}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
