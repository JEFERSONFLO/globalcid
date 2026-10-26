import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { useCreateTask, useDeleteTask, useTasks, useToggleTaskStatus } from "../hook/useDashboard";
import type { Task } from "../types/types";


interface TodoListWidgetProps {
    tasks?: Task[];
}

export default function TodoListWidget({ tasks = [] }: TodoListWidgetProps) {
    const theme = useTheme();
    const [newTaskText, setNewTaskText] = useState("");

    // Hooks para las operaciones de tareas
    const { data: serverTasks = [], isLoading, error } = useTasks();
    const createTaskMutation = useCreateTask();
    const deleteTaskMutation = useDeleteTask();
    const toggleTaskMutation = useToggleTaskStatus();

    // Determinar qué datos mostrar (prop vs servidor)
    const displayTasks = tasks.length > 0 ? tasks : serverTasks;

    // Función para marcar/desmarcar tarea
    const toggleTask = (taskId: string, currentCompleted: boolean) => {
        toggleTaskMutation.mutate(
            { id: taskId, completed: !currentCompleted },
            {
                onError: (error) => {
                    console.error("Error al actualizar tarea:", error);
                }
            }
        );
    };

    // Función para agregar nueva tarea
    const addTask = () => {
        if (newTaskText.trim() === "") return;

        createTaskMutation.mutate(newTaskText.trim(), {
            onSuccess: () => {
                setNewTaskText("");
            },
            onError: (error) => {
                console.error("Error al crear tarea:", error);
            }
        });
    };

    // Función para eliminar tarea
    const deleteTask = (taskId: string) => {
        deleteTaskMutation.mutate(taskId, {
            onError: (error) => {
                console.error("Error al eliminar tarea:", error);
            }
        });
    };

    // Estados de carga y error
    if (isLoading) {
        return (
            <div
                className="rounded-lg border p-5 shadow-sm h-full flex flex-col"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <h3
                    className="mb-3 text-base font-semibold"
                    style={{ color: theme.palette.text.primary }}
                >
                    Lista de Tareas
                </h3>
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="rounded-lg border p-5 shadow-sm h-full flex flex-col"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <h3
                    className="mb-3 text-base font-semibold"
                    style={{ color: theme.palette.text.primary }}
                >
                    Lista de Tareas
                </h3>
                <div className="flex-1 flex items-center justify-center text-red-500">
                    Error al cargar las tareas
                </div>
            </div>
        );
    }

    return (
        <div
            className="rounded-lg border p-5 shadow-sm h-full flex flex-col"
            style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
            }}
        >
            <h3
                className="mb-3 text-base font-semibold"
                style={{ color: theme.palette.text.primary }}
            >
                Lista de Tareas
            </h3>

            {/* Input para agregar nueva tarea */}
            <div className="flex gap-2 mb-4">
                <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTask()}
                    placeholder="Nueva tarea..."
                    className="flex-1 px-3 py-2 border rounded-lg text-sm"
                    style={{
                        borderColor: theme.palette.divider,
                        backgroundColor: theme.palette.background.default,
                        color: theme.palette.text.primary,
                    }}
                    disabled={createTaskMutation.isPending}
                />
                <button
                    onClick={addTask}
                    disabled={createTaskMutation.isPending || newTaskText.trim() === ""}
                    className="px-3 py-2 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                        backgroundColor: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                    }}
                >
                    {createTaskMutation.isPending ? "Agregando..." : "Agregar"}
                </button>
            </div>

            {/* Lista de tareas */}
            <div className="flex-1 overflow-auto">
                <ul className="space-y-2 text-sm">
                    {displayTasks.map((task) => (
                        <li
                            key={task.id}
                            className={`flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-opacity-50 ${task.completed ? "opacity-70" : ""
                                }`}
                            style={{
                                color: task.completed
                                    ? theme.palette.text.disabled
                                    : theme.palette.text.primary,
                            }}
                        >
                            <div className="flex items-center gap-3 flex-1">
                                <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => toggleTask(task.id, task.completed)}
                                    disabled={toggleTaskMutation.isPending}
                                    className="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                                <span className={task.completed ? "line-through" : ""}>
                                    {task.title}
                                </span>
                            </div>
                            <button
                                onClick={() => deleteTask(task.id)}
                                disabled={deleteTaskMutation.isPending}
                                className="text-red-500 hover:text-red-700 text-xs px-2 py-1 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {deleteTaskMutation.isPending ? "Eliminando..." : "Eliminar"}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Contador de tareas */}
            <div className="mt-3 pt-3 border-t text-xs"
                style={{ borderColor: theme.palette.divider }}
            >
                <span style={{ color: theme.palette.text.secondary }}>
                    {displayTasks.filter(task => !task.completed).length} tareas pendientes
                </span>
            </div>
        </div>
    );
}