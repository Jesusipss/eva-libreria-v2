export interface Task {
  id: string;
  userId: string;
  title: string;
  isCompleted: boolean;
  photoUri: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}

export type NewTaskData = Omit<Task, 'id' | 'userId' | 'createdAt' | 'isCompleted'>;