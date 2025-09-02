import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy, limit, DocumentData } from 'firebase/firestore';
import { db } from './firebase';

// Type for Chrost collection items
export interface ChrostItem {
  id: string;
  messages?: string[];
  createdAt: Date;
  updatedAt: Date;
  [key: string]: any; // For any additional fields
}

// Type for operation result with error handling
export interface FirestoreResult<T> {
  data?: T;
  error?: {
    message: string;
    code?: string;
    original?: any;
  };
}

// Fetch all items from the chrost collection
export async function getChrostItems(): Promise<FirestoreResult<ChrostItem[]>> {
  try {
    const chrostCollection = collection(db, 'chrost');
    const chrostQuery = query(chrostCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(chrostQuery);

    const items = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as ChrostItem;
    });

    return { data: items };
  } catch (error: any) {
    console.error('Error fetching Chrost items:', error);
    if (error.code === 'permission-denied') {
      return {
        error: {
          message: 'You do not have permission to access these items',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while fetching items',
        code: error.code,
        original: error
      }
    };
  }
}

// Add a new item to the chrost collection
export async function addChrostItem(item: Omit<ChrostItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<FirestoreResult<string>> {
  try {
    const chrostCollection = collection(db, 'chrost');
    const now = new Date();

    const docRef = await addDoc(chrostCollection, {
      ...item,
      createdAt: now,
      updatedAt: now,
    });

    return { data: docRef.id };
  } catch (error: any) {
    console.error('Error adding Chrost item:', error);
    if (error.code === 'permission-denied') {
      return {
        error: {
          message: 'You do not have permission to add items',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while adding the item',
        code: error.code,
        original: error
      }
    };
  }
}

// Update an existing item in the chrost collection
export async function updateChrostItem(id: string, item: Partial<Omit<ChrostItem, 'id' | 'createdAt'>>): Promise<FirestoreResult<void>> {
  try {
    const docRef = doc(db, 'chrost', id);

    await updateDoc(docRef, {
      ...item,
      updatedAt: new Date(),
    });

    return { data: undefined };
  } catch (error: any) {
    console.error(`Error updating Chrost item ${id}:`, error);
    if (error.code === 'permission-denied') {
      return {
        error: {
          message: 'You do not have permission to update this item',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while updating the item',
        code: error.code,
        original: error
      }
    };
  }
}

// Delete an item from the chrost collection
export async function deleteChrostItem(id: string): Promise<FirestoreResult<void>> {
  try {
    const docRef = doc(db, 'chrost', id);
    await deleteDoc(docRef);
    return { data: undefined };
  } catch (error: any) {
    console.error(`Error deleting Chrost item ${id}:`, error);
    if (error.code === 'permission-denied') {
      return {
        error: {
          message: 'You do not have permission to delete this item',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while deleting the item',
        code: error.code,
        original: error
      }
    };
  }
}
