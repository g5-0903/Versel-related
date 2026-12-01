import { create } from "zustand";
import { toast } from "react-toastify";
import { supabase } from "./supabaseClient"; 

export const useStudentStore = create((set) => ({
    students: [],
    isLoading: false,
    clearRecords: () => set({ students: [] }),

    getRecords: async () => {
        set({ isLoading: true });
        try {
            const { data, error } = await supabase
                .from("students")
                .select("*")
                .order("id", { ascending: true });
            if (error) throw error;
            set({ students: data || [] });
        } catch (err) {
            toast.error(err.message || "Failed to fetch records");
        } finally {
            set({ isLoading: false });
        }
    },

    addRecord: async (newStudent) => {
        set({ isLoading: true });
        try {
            const { data, error } = await supabase
                .from("students")
                .insert([newStudent])
                .select();
            if (error) throw error;
            set((state) => ({ students: [...state.students, data[0]] }));
            toast.success("Record added successfully!");
        } catch (err) {
            toast.error(err.message || "Add failed");
        } finally {
            set({ isLoading: false });
        }
    },

    updateRecord: async (id, updatedData) => {
        set({ isLoading: true });
        try {
            const { data, error } = await supabase
                .from("students")
                .update(updatedData)
                .eq("id", id)
                .select();
            if (error) throw error;
            
            set((state) => ({
                students: state.students.map((student) =>
                    student.id === id ? data[0] : student
                ),
            }));
            toast.success("Record updated successfully!");
        } catch (err) {
            toast.error(err.message || "Update failed");
        } finally {
            set({ isLoading: false });
        }
    },

    deleteRecord: async (id) => { // Note: Singular name 'deleteRecord'
        try {
            const { error } = await supabase
                .from("students")
                .delete()
                .eq("id", id);
            if (error) throw error;
            
            set((state) => ({
                students: state.students.filter((student) => student.id !== id),
            }));
            toast.success("Record deleted successfully!");
        } catch (err) {
            toast.error(err.message || "Delete failed");
        }
    },
}));