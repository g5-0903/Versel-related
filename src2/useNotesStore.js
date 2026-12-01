import { create } from "zustand";
import { supabase } from "./supabaseClient";

export const useNotesStore=create((set)=>({
    notes:[],
    loading: false,
    error:null,


    fetchNotes:async()=>{
        set({loading:true,error:null});
        const { data,error }=await supabase
        .from("notes")
        .select("*")
        .order("created_at",{ascending:false});

        if(error){
            set({error:error.message,loading:false});
        }else{
            set({notes:data,loading:false});
        }
    },


    addNote:async (title,content,userId)=>{
        set({error:null});
        const{ data,error }=await supabase
        .from("notes")
        .insert([{title,content,user_id:userId}])
        .select()
        .single();

        if(error){
            set({error:error.message});
        }else{
            set((state)=>({notes:[data, ...state.notes]}));
        }
    },


    updateNote:async (id,title,content)=>{
        set({error:null});
        const { data,error }= await supabase
        .from("notes")
        .update({title,content})
        .eq("id",id)
        .select()
        .single();

        if(error){
            set({error:error.message});
        }else{
            set((state)=>({
                notes:state.notes.map((note)=>(note.id===id?data:note)),
            }));
        }
    },


    deleteNote: async(id)=>{
        set({error:null});
        const { error } = await supabase.from("notes").delete().eq("id",id);

        if(error){
            set({error: error.message});
        }else{
            set((state)=>({
                notes: state.notes.filter((note)=>note.id!==id),
            }));
        }
    },


    clearNotes:()=>set({notes:[],error:null}),
}));