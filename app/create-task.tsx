import { pickImage } from '@/app/services/file-photo-service';
import { useTasks } from '@/components/contex/task-context';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function CreateTaskScreen() {
    const [title, setTitle] = useState('');
    const [tempPhotoUri, setTempPhotoUri] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const { addTask } = useTasks();

    const handlePickImage = async () => {
        const uri = await pickImage();
        setTempPhotoUri(uri);
    };

    const handleSaveTask = async () => {
        if (title.trim().length === 0) {
            Alert.alert('Error', 'El título de la tarea es obligatorio.');
            return;
        }

        if (!tempPhotoUri) {
             Alert.alert('Error', 'La foto de la tarea es obligatoria para el registro.');
            return;
        }

        setIsSaving(true);
        try {
            await addTask(title, tempPhotoUri);
            Alert.alert('Éxito', 'Tarea creada, ubicación y foto guardadas.');
            router.back();
        } catch (error) {
            Alert.alert('Error', 'No se pudo guardar la tarea. Revise los permisos o el sistema de archivos.');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const isButtonDisabled = !tempPhotoUri || !title || isSaving;

    return (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
                
                <Text style={styles.label}>Título de la Tarea:</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Ir a buscar el libro de programación"
                    value={title}
                    onChangeText={setTitle}
                    editable={!isSaving}
                />

                <Text style={styles.label}>Foto:</Text>
                <Pressable style={styles.imageButton} onPress={handlePickImage} disabled={isSaving}>
                    <Text style={styles.imageButtonText}>
                        {tempPhotoUri ? 'Cambiar Foto' : 'Seleccionar Foto'}
                    </Text>
                </Pressable>

                {tempPhotoUri && (
                    <Image source={{ uri: tempPhotoUri }} style={styles.previewImage} />
                )}
                
                <Text style={styles.infoText}>
                    La ubicación se registrará automáticamente al guardar la tarea.
                </Text>


                <Pressable 
                    style={[styles.saveButton, isButtonDisabled && styles.disabledButton]} 
                    onPress={handleSaveTask}
                    disabled={isButtonDisabled}
                >
                    <Text style={styles.saveButtonText}>
                        {isSaving ? 'Guardando...' : 'Guardar Tarea'}
                    </Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        paddingBottom: 40,
        backgroundColor: '#f0f0f0',
    },
    container: { 
        flex: 1, 
        padding: 20, 
        backgroundColor: '#fff',
        borderRadius: 10,
        margin: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
    },
    label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: '#333' },
    input: { height: 45, borderColor: '#ccc', borderWidth: 1, marginBottom: 20, paddingHorizontal: 10, borderRadius: 5, backgroundColor: '#fff' },
    imageButton: { backgroundColor: '#1E90FF', padding: 12, borderRadius: 5, alignItems: 'center', marginBottom: 15 },
    imageButtonText: { color: '#fff', fontWeight: 'bold' },
    previewImage: { width: '100%', height: 200, resizeMode: 'cover', borderRadius: 5, marginBottom: 20, borderWidth: 1, borderColor: '#eee' },
    infoText: { fontSize: 14, color: '#555', fontStyle: 'italic', textAlign: 'center', marginVertical: 15 },
    saveButton: { backgroundColor: '#068b39ff', padding: 15, borderRadius: 5, alignItems: 'center', marginTop: 30 },
    saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    disabledButton: { backgroundColor: '#cccccc' }
});