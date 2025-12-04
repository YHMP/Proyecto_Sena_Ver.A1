# Prototipos de Maquetación XML para Android - ContrataPlus

Este directorio contiene prototipos de maquetación XML para dispositivos móviles Android del proyecto ContrataPlus.

## 📱 Layouts Implementados

### 1. **ConstraintLayout** - LoginConstraintLayout.xml
- **Pantalla:** Login
- **Características:**
  - Posicionamiento relativo entre elementos usando constraints
  - Ideal para diseños complejos y responsivos
  - Rendimiento optimizado
- **Elementos:**
  - Logo centrado
  - Campos de Usuario/Email y Contraseña
  - Botones de Login y Registro
  - Diseño completamente responsivo

### 2. **FrameLayout** - PaginaPrincipalFrameLayout.xml
- **Pantalla:** Página Principal
- **Características:**
  - Elementos apilados (overlay)
  - Imagen de fondo con overlay semi-transparente
  - FAB (Floating Action Button) superpuesto
- **Elementos:**
  - Fondo con imagen
  - Barra de búsqueda
  - RecyclerView horizontal para postulaciones
  - Botón flotante de perfil

### 3. **LinearLayout** - MisDocumentosLinearLayout.xml
- **Pantalla:** Mis Documentos
- **Características:**
  - Organización vertical simple
  - Fácil de implementar y mantener
  - Ideal para listas y formularios
- **Elementos:**
  - Toolbar con botón de retroceso
  - Botón para subir documentos
  - Cards de documentos con iconos
  - Botones de eliminación

### 4. **CoordinatorLayout** - CrearPostCoordinatorLayout.xml
- **Pantalla:** Crear Postulación
- **Características:**
  - Comportamientos coordinados y animaciones
  - CollapsingToolbarLayout con efecto parallax
  - Scroll coordinado entre AppBar y contenido
- **Elementos:**
  - Header colapsable con imagen de fondo
  - Formulario completo de creación
  - FAB para guardar borradores
  - Efectos visuales sofisticados

### 5. **RelativeLayout** - MisAplicacionesRelativeLayout.xml
- **Pantalla:** Mis Aplicaciones
- **Características:**
  - Posicionamiento relativo al padre o hermanos
  - Útil para layouts con elementos anclados
  - Bueno para diseños con secciones fijas
- **Elementos:**
  - Toolbar fijo superior
  - TabLayout para filtros
  - RecyclerView para lista de aplicaciones
  - Panel de estadísticas fijo inferior

## 🎨 Tema de Color

Todos los layouts utilizan el tema naranja principal del proyecto:
- **Color Principal:** `#F19F32`
- **Color Secundario:** `#6C757D`
- **Color Éxito:** `#28A745`
- **Color Error:** `#DC3545`

## 📦 Componentes de Material Design Utilizados

- **MaterialCardView:** Tarjetas con elevación y bordes redondeados
- **TextInputLayout:** Campos de entrada con estilos Material
- **FloatingActionButton:** Botones de acción flotantes
- **Toolbar:** Barra de navegación superior
- **TabLayout:** Pestañas para filtrado
- **RecyclerView:** Listas eficientes y scrollables

## 🚀 Implementación

Estos archivos XML son prototipos para desarrollo Android nativo y demuestran cómo se podrían implementar las pantallas del proyecto ContrataPlus en una aplicación móvil.

### Requisitos para implementación real:
1. Android Studio
2. SDK de Android (API 21+)
3. Material Components library
4. AndroidX libraries

### Próximos Pasos:
- Crear actividades/fragmentos en Kotlin/Java
- Implementar ViewModels para lógica de negocio
- Conectar con backend (API REST/Supabase)
- Implementar navegación con Navigation Component
- Añadir animaciones y transiciones

## 📝 Notas

- Todos los drawables (@drawable/...) son referencias simbólicas
- Los IDs (@+id/...) deben referenciarse en el código Kotlin/Java
- Los strings deberían externalizarse en `strings.xml` para i18n
- Las dimensiones deberían definirse en `dimens.xml` para consistencia

## 🔗 Relación con el Proyecto React

Este proyecto principal está desarrollado en React + Vite + TypeScript. Estos prototipos XML sirven como:
- Documentación de diseño móvil
- Base para futuras versiones nativas
- Referencia para diseño responsive web
- Material académico para entregables

---

**Proyecto:** ContrataPlus - Sistema de Contratación  
**Fecha:** Diciembre 2025  
**Tecnología:** Android XML Layouts
