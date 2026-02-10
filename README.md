# Proyecto Final JavaScript – Simulador Librería Ecommerce

## 📚 MC Librería

Proyecto final del curso de **JavaScript**.  
Se trata de un **simulador de Ecommerce** que permite visualizar un catálogo de productos, gestionar un carrito de compras y finalizar una compra simulada mediante un formulario de checkout.

---

## 🎯 Objetivo del proyecto

Aplicar los conceptos fundamentales de JavaScript vistos en el curso:

- Manipulación del DOM
- Manejo de eventos
- Uso de arrays y objetos
- Funciones reutilizables
- Consumo de datos remotos (fetch)
- Persistencia de datos con localStorage
- Flujo completo de una lógica de negocio

---

## ⚙️ Funcionalidades

- Carga de productos desde una **API externa** (`fetch`)
- Render dinámico del catálogo desde JavaScript
- Agregar, incrementar, decrementar y eliminar productos del carrito
- Cálculo automático de subtotal y total
- Persistencia del carrito con **localStorage**
- Formulario de checkout con:
  - Datos precargados
  - Validación de campos
  - Validación de formato de email
- Confirmaciones y alertas mediante **SweetAlert2**
- Simulación de orden de compra con ID generado

---

## 🧠 Flujo de la aplicación

1. Se cargan los productos desde una API externa
2. El usuario agrega productos al carrito
3. El carrito permite modificar cantidades o vaciarse
4. Se calculan los totales automáticamente
5. El usuario completa el checkout (nombre y email)
6. Se valida el email
7. Se confirma la compra
8. Se genera una orden simulada y se limpia el carrito


---

## 🌐 Fuente de datos

Los productos se obtienen desde una API externa en formato JSON:

https://api.npoint.io/30af99e4704adbc3915b?utm_source=chatgpt.com
## 📁 Estructura del proyecto

