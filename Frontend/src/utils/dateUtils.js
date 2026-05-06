// Date utility functions used across multiple components.

export const formatDate = (dateString) => {
  if (!dateString) return "No due date";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// A task is overdue if its due date is in the past and it is not Done.
export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === "Done") return false;
  return new Date(dueDate) < new Date();
};
