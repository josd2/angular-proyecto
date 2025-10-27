import { Injectable, inject } from '@angular/core';
import { Database, get, onValue, ref, remove, set, update, query, orderByChild, equalTo } from '@angular/fire/database';
import { Observable } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';

export enum PATHFireBase {
  Usuarios = 'users',
  Salones = 'salones',
  Clientes = 'clientes',
  Reservas = 'reservas',
  Eventos = 'eventos',
  Boletos = 'boletos',
  Compras = 'compras'
}

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private db = inject(Database);

  async getAll(path: PATHFireBase) {
    const dbref = ref(this.db, path);
    const snapshot = await get(dbref);
    return snapshot.exists() ? snapshot.val() : [];
  }

  // Nuevo método para buscar por campo específico
  async getCollectionWhere(path: PATHFireBase, field: string, value: any): Promise<any[]> {
    const dbref = ref(this.db, path);
    const snapshot = await get(dbref);
    
    if (!snapshot.exists()) {
      return [];
    }

    const data = snapshot.val();
    const results = [];

    // Convertir objeto a array y filtrar
    for (const key in data) {
      if (data.hasOwnProperty(key) && data[key][field] === value) {
        results.push({
          id: key,
          ...data[key]
        });
      }
    }

    return results;
  }

  // Método alternativo usando queries de RTDB (más eficiente)
  async getCollectionWhereQuery(path: PATHFireBase, field: string, value: any): Promise<any[]> {
    try {
      const dbref = ref(this.db, path);
      const q = query(dbref, orderByChild(field), equalTo(value));
      const snapshot = await get(q);
      
      if (!snapshot.exists()) {
        return [];
      }

      const data = snapshot.val();
      const results = [];

      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          results.push({
            id: key,
            ...data[key]
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Error en query:', error);
      // Fallback al método manual si la query falla
      return this.getCollectionWhere(path, field, value);
    }
  }

  createResource(path: PATHFireBase) {
    return rxResource({
      stream: () => {
        return new Observable<{ data: any, error: string }>(observer => {
          const dbref = ref(this.db, path);
          const unsubscribe = onValue(
            dbref,
            (snapshot) => {
              if (snapshot.exists()) {
                let data_ = snapshot.val();
                let array_ = Object.keys(data_)
                  .map(key => ({
                    id: key,
                    ...data_[key]
                  }));
                observer.next({ data: array_, error: '' })
              } else {
                observer.next({ data: [], error: '' });
              }
            },
            (error) => {
              observer.error(error);
            }
          );
          return () => unsubscribe();
        })
      }
    });
  }

  async add(path: PATHFireBase, id: string, data: any) {
  try {
    console.log(`FirebaseService.add: Guardando en ${path}/${id}`, data);
    const dbref = ref(this.db, path + '/' + id);
    await set(dbref, data);
    console.log(`✓ FirebaseService.add: Datos guardados exitosamente en ${path}/${id}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ FirebaseService.add: Error guardando en ${path}/${id}:`, error);
    throw error;
  }
}

async edit(path: PATHFireBase, id: string, data: any) {
  try {
    console.log(`FirebaseService.edit: Actualizando ${path}/${id}`, data);
    const dbref = ref(this.db, path + '/' + id);
    await update(dbref, data);
    console.log(`✓ FirebaseService.edit: Datos actualizados exitosamente en ${path}/${id}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ FirebaseService.edit: Error actualizando ${path}/${id}:`, error);
    throw error;
  }
}

  async delete(path: PATHFireBase, id: string) {
    const dbref = ref(this.db, path + '/' + id)
    return remove(dbref);
  }

  async getById(path: PATHFireBase, id: string): Promise<any> {
  try {
    const dbref = ref(this.db, path + '/' + id);
    const snapshot = await get(dbref);
    
    if (snapshot.exists()) {
      return {
        id: id,
        ...snapshot.val()
      };
    } else {
      return null; // Elemento no encontrado
    }
  } catch (error) {
    console.error(`Error obteniendo elemento por ID en ${path}:`, error);
    throw error;
  }
}

// Y mantienes getUserbyId como alias para usuarios
async getUserbyId(id: string): Promise<any> {
  return this.getById(PATHFireBase.Usuarios, id);
}
async getSalonId(id: string): Promise<any> {
  return this.getById(PATHFireBase.Salones, id);
}
}