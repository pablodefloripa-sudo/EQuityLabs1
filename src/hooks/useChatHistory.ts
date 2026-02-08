import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model_used?: string;
  diamonds_cost?: number;
  created_at: string;
}

export interface ChatProject {
  id: string;
  name: string;
  messages: ChatMessage[];
  lastActivity: string;
}

export const useChatHistory = () => {
  const { user, isAuthenticated } = useAuth();
  const [projects, setProjects] = useState<ChatProject[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load all chat history grouped by project
  const loadHistory = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('chat_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Group messages by project_id
      const projectMap = new Map<string, ChatProject>();
      
      (data || []).forEach((msg) => {
        const projectId = msg.project_id;
        if (!projectMap.has(projectId)) {
          projectMap.set(projectId, {
            id: projectId,
            name: msg.project_name || 'Nuevo Proyecto',
            messages: [],
            lastActivity: msg.created_at,
          });
        }
        
        const project = projectMap.get(projectId)!;
        project.messages.push({
          id: msg.id,
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content,
          model_used: msg.model_used || undefined,
          diamonds_cost: msg.diamonds_cost || undefined,
          created_at: msg.created_at,
        });
        
        if (new Date(msg.created_at) > new Date(project.lastActivity)) {
          project.lastActivity = msg.created_at;
        }
      });

      const projectList = Array.from(projectMap.values())
        .sort((a, b) => new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime());
      
      setProjects(projectList);
      
      // Set current project to most recent, or create new if none
      if (projectList.length > 0 && !currentProjectId) {
        setCurrentProjectId(projectList[0].id);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, currentProjectId]);

  useEffect(() => {
    if (isAuthenticated) {
      loadHistory();
    } else {
      setProjects([]);
      setCurrentProjectId(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, loadHistory]);

  // Create a new project
  const createProject = useCallback((name: string = 'Nuevo Proyecto'): string => {
    const newId = crypto.randomUUID();
    const newProject: ChatProject = {
      id: newId,
      name,
      messages: [],
      lastActivity: new Date().toISOString(),
    };
    
    setProjects(prev => [newProject, ...prev]);
    setCurrentProjectId(newId);
    return newId;
  }, []);

  // Add a message to current project
  const addMessage = useCallback(async (
    role: 'user' | 'assistant',
    content: string,
    modelUsed?: string,
    diamondsCost?: number
  ): Promise<boolean> => {
    if (!user) return false;

    let projectId = currentProjectId;
    
    // Create new project if none exists
    if (!projectId) {
      projectId = createProject();
    }

    try {
      const { data, error } = await supabase
        .from('chat_history')
        .insert({
          user_id: user.id,
          project_id: projectId,
          project_name: projects.find(p => p.id === projectId)?.name || 'Nuevo Proyecto',
          role,
          content,
          model_used: modelUsed,
          diamonds_cost: diamondsCost,
        })
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setProjects(prev => prev.map(p => {
        if (p.id === projectId) {
          return {
            ...p,
            messages: [...p.messages, {
              id: data.id,
              role: data.role as 'user' | 'assistant',
              content: data.content,
              model_used: data.model_used || undefined,
              diamonds_cost: data.diamonds_cost || undefined,
              created_at: data.created_at,
            }],
            lastActivity: data.created_at,
          };
        }
        return p;
      }));

      return true;
    } catch (error) {
      console.error('Error saving message:', error);
      return false;
    }
  }, [user, currentProjectId, projects, createProject]);

  // Get messages for current project
  const getCurrentMessages = useCallback((): ChatMessage[] => {
    if (!currentProjectId) return [];
    const project = projects.find(p => p.id === currentProjectId);
    return project?.messages || [];
  }, [currentProjectId, projects]);

  // Rename project
  const renameProject = useCallback(async (projectId: string, newName: string) => {
    if (!user) return;

    try {
      await supabase
        .from('chat_history')
        .update({ project_name: newName })
        .eq('user_id', user.id)
        .eq('project_id', projectId);

      setProjects(prev => prev.map(p => 
        p.id === projectId ? { ...p, name: newName } : p
      ));
    } catch (error) {
      console.error('Error renaming project:', error);
    }
  }, [user]);

  // Delete project
  const deleteProject = useCallback(async (projectId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('chat_history')
        .delete()
        .eq('user_id', user.id)
        .eq('project_id', projectId);

      setProjects(prev => prev.filter(p => p.id !== projectId));
      
      if (currentProjectId === projectId) {
        setCurrentProjectId(projects[0]?.id || null);
      }
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  }, [user, currentProjectId, projects]);

  return {
    projects,
    currentProjectId,
    isLoading,
    setCurrentProjectId,
    createProject,
    addMessage,
    getCurrentMessages,
    renameProject,
    deleteProject,
    reloadHistory: loadHistory,
  };
};
