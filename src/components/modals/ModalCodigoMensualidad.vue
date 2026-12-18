<template>
    <BaseModal v-model="isOpen" :title="paso === 1 ? 'Elige tu sede' : 'Añadir mensualidad'"
        :subtitle="paso === 1 ? 'Selecciona donde tienes tu mensualidad' : sedeSeleccionada?.Nombre ?? ''"
        :size="paso === 1 ? 'lg' : 'md'" :confirm-label="paso === 1 ? 'Continuar' : 'Agregar mensualidad'"
        :confirm-disabled="confirmDeshabilitado" :loading="guardando" loading-label="Agregando..."
        :show-cancel="true" cancel-label="Cancelar" @confirm="manejarConfirmacion"
        @update:modelValue="v => { if (!v) resetear() }">

        <template #icon>
            <div
                class="w-9 h-9 rounded-xl bg-[#0D291C] border border-[#7FD344]/30 flex items-center justify-center flex-shrink-0">
                <svg v-if="paso === 1" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="#7FD344"
                    viewBox="0 0 24 24">
                    <path
                        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="#7FD344"
                    viewBox="0 0 24 24">
                    <path
                        d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l7.59-7.59L21 8l-9 9z" />
                </svg>
            </div>
        </template>

        <!-- ── PASO 1: Selección de sede ── -->
        <template v-if="paso === 1">
            <div class="px-5 py-4">
                <div v-if="loadingSedes" class="grid grid-cols-3 gap-2.5">
                    <div v-for="n in 6" :key="n" class="h-[100px] rounded-2xl bg-gray-100 animate-pulse" />
                </div>

                <div v-else class="grid grid-cols-3 gap-2.5">
                    <div v-if="sedes.length === 0"
                        class="col-span-3 flex flex-col items-center gap-2 py-10 text-gray-300">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor"
                            viewBox="0 0 24 24">
                            <path
                                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                        </svg>
                        <span class="text-sm font-semibold">No hay sedes disponibles</span>
                    </div>

                    <button v-for="sede in sedes" :key="sede.IdEstacionamiento" type="button"
                        @click="sedeSeleccionada = sede"
                        class="relative flex flex-col items-center gap-2 px-2 py-4 rounded-2xl border-2 cursor-pointer transition-all"
                        :class="sedeSeleccionada?.IdEstacionamiento === sede.IdEstacionamiento
                            ? 'border-[#299261] bg-[#f0fdf4] shadow-[0_0_0_3px_rgba(41,146,97,0.1)]'
                            : 'border-gray-200 bg-gray-50 hover:border-[#b8e6cc] hover:bg-[#f0fdf4]'">
                        <div class="absolute top-2 right-2 w-[18px] h-[18px] rounded-full bg-[#299261] flex items-center justify-center transition-all"
                            :class="sedeSeleccionada?.IdEstacionamiento === sede.IdEstacionamiento
                                ? 'opacity-100 scale-100'
                                : 'opacity-0 scale-50'">
                            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="white"
                                viewBox="0 0 24 24">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                            </svg>
                        </div>

                        <div class="w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all"
                            :class="sedeSeleccionada?.IdEstacionamiento === sede.IdEstacionamiento
                                ? 'bg-[#299261] border-[#299261] text-white'
                                : 'bg-white border-gray-200 text-gray-400'">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                            </svg>
                        </div>

                        <p class="text-[0.72rem] font-black text-[#232B3A] text-center leading-tight">{{ sede.Nombre }}
                        </p>
                    </button>
                </div>
            </div>
        </template>

        <!-- ── PASO 2: Formulario ── -->
        <template v-else>
            <div class="flex flex-col gap-4 px-5 py-4">
                <button type="button" @click="volverASedes"
                    class="self-start flex items-center gap-1.5 text-[0.7rem] font-black text-gray-400 hover:text-[#299261] transition-colors cursor-pointer border-none bg-transparent p-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor"
                        viewBox="0 0 24 24">
                        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                    </svg>
                    Cambiar sede
                </button>

                <div class="flex items-center gap-2.5 px-3 py-2.5 bg-[#f0fdf4] border-2 border-[#c8e6c9] rounded-xl">
                    <div class="w-7 h-7 rounded-lg bg-[#299261] flex items-center justify-center flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="white" viewBox="0 0 24 24">
                            <path
                                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                        </svg>
                    </div>
                    <span class="text-[0.82rem] font-black text-[#0D291C]">{{ sedeSeleccionada?.Nombre }}</span>
                </div>

                <!-- Identificación -->
                <div class="flex flex-col gap-2.5">
                    <p class="section-label">Identificación</p>
                    <div class="flex flex-col gap-1">
                        <label for="mensualidad-documento" class="field-label">Número de documento <span
                                class="text-red-400">*</span></label>
                        <div class="relative">
                            <input id="mensualidad-documento" v-model="form.Documento" type="text" class="field-input"
                                :class="{ 'border-[#299261]': buscandoDoc }" placeholder="Ej: 109..." autocomplete="off"
                                @input="onDocumentoInput" maxlength="10"
                                :disabled="(formularioListo && !editandoDoc) || bloqueado" />
                            <div v-if="buscandoDoc" class="absolute right-3 top-1/2 -translate-y-1/2 flex">
                                <span class="spinner-sm" />
                            </div>
                            <div v-else-if="usuarioEncontrado"
                                class="absolute right-3 top-1/2 -translate-y-1/2 text-[#299261] flex">
                                <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                </svg>
                            </div>
                        </div>

                        <p v-if="msgDoc" class="text-[0.7rem] font-semibold pl-0.5 mt-0.5"
                            :class="usuarioEncontrado ? 'text-[#299261]' : bloqueado ? 'text-amber-700' : 'text-gray-400'">
                            {{ msgDoc }}
                        </p>

                        <Transition name="fade">
                            <div v-if="formularioListo && !editandoDoc && !bloqueado"
                                class="flex items-center justify-between flex-wrap gap-1.5 mt-1">
                                <button type="button" @click="habilitarEdicionDoc"
                                    class="inline-flex items-center gap-1.5 text-[0.67rem] font-extrabold text-gray-400 bg-transparent border-none cursor-pointer p-0 underline underline-offset-2 transition-colors hover:text-[#299261]">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor"
                                        viewBox="0 0 24 24">
                                        <path
                                            d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                    </svg>
                                    ¿Documento incorrecto? Corregir
                                </button>
                                <span v-if="busquedasRealizadas > 1"
                                    class="text-[0.6rem] font-bold text-amber-800 bg-amber-50 border border-yellow-200 rounded-full px-2 py-0.5">
                                    {{ LIMITE_BUSQUEDAS - busquedasRealizadas }} intentos restantes
                                </span>
                            </div>
                        </Transition>

                        <Transition name="fade">
                            <div v-if="bloqueado"
                                class="flex items-center gap-2 px-3 py-2.5 rounded-xl text-[0.77rem] font-bold bg-amber-50 text-amber-800 border-[1.5px] border-yellow-200">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor"
                                    viewBox="0 0 24 24">
                                    <path
                                        d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
                                </svg>
                                Demasiados intentos. Cierra el modal y vuelve a intentarlo.
                            </div>
                        </Transition>
                    </div>
                </div>

                <!-- Comunidad UCC -->
                <Transition name="fade">
                    <div v-if="esSede24 && formularioListo && !usuarioEncontrado"
                        class="bg-green-50 border-[1.5px] border-green-300 rounded-2xl p-4">
                        <div class="flex items-center gap-2 text-[0.82rem] font-black text-[#0D291C]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="#0D291C"
                                viewBox="0 0 24 24">
                                <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
                            </svg>
                            ¿Eres Comunidad UCC?
                        </div>
                        <div class="flex gap-2 mt-2.5">
                            <button type="button" @click="seleccionarComunidadUcc(true)" class="choice-btn"
                                :class="{ 'choice-btn--on': esEstudiante === true }">
                                Sí, soy comunidad UCC
                            </button>
                            <button type="button" @click="seleccionarComunidadUcc(false)" class="choice-btn"
                                :class="{ 'choice-btn--on': esEstudiante === false }">
                                No, continuar
                            </button>
                        </div>
                        <Transition name="fade">
                            <div v-if="esEstudiante === true" class="flex flex-col gap-1 mt-3">
                                <label class="field-label">¿Eres Estudiante o Empleado? <span
                                        class="text-red-400">*</span></label>
                                <div class="flex gap-2 mt-1.5">
                                    <button type="button" @click="seleccionarTipoUcc('Estudiante')" class="choice-btn"
                                        :class="{ 'choice-btn--on': tipoUcc === 'Estudiante' }">
                                        Estudiante
                                    </button>
                                    <button type="button" @click="seleccionarTipoUcc('Empleado')" class="choice-btn"
                                        :class="{ 'choice-btn--on': tipoUcc === 'Empleado' }">
                                        Empleado
                                    </button>
                                </div>
                                <Transition name="fade">
                                    <div v-if="tipoUcc" class="flex flex-col gap-1 mt-3">
                                        <label for="codigo-ucc" class="field-label">
                                            Código {{ tipoUcc === 'Estudiante' ? 'estudiante' : 'empleado' }} UCC
                                            <span class="text-red-400">*</span>
                                        </label>
                                        <div class="relative">
                                            <input id="codigo-ucc" v-model="form.CodigoEstudianteUCC" type="text"
                                                class="field-input" @input="onCodigoUccInput"
                                                @keydown.enter.prevent maxlength="20" />
                                            <div v-if="buscandoCodigoUcc"
                                                class="absolute right-3 top-1/2 -translate-y-1/2 flex">
                                                <span class="spinner-sm" />
                                            </div>
                                            <div v-else-if="uccEncontrado"
                                                class="absolute right-3 top-1/2 -translate-y-1/2 text-[#299261] flex">
                                                <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                                </svg>
                                            </div>
                                        </div>
                                        <p v-if="msgCodigoUcc" class="text-[0.7rem] font-semibold pl-0.5 mt-0.5"
                                            :class="uccEncontrado ? 'text-[#299261]' : 'text-gray-400'">
                                            {{ msgCodigoUcc }}
                                        </p>
                                    </div>
                                </Transition>
                            </div>
                        </Transition>
                    </div>
                </Transition>

                <Transition name="reveal">
                    <div v-if="formularioListo" class="flex flex-col gap-5">
                        <div v-if="usuarioEncontrado"
                            class="flex items-start gap-2 bg-green-50 border-[1.5px] border-green-300 rounded-xl px-3 py-2.5 text-[0.77rem] font-semibold text-green-800 leading-snug">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="#166534"
                                viewBox="0 0 24 24" class="shrink-0 mt-0.5">
                                <path
                                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                            Mensualidad encontrada — revisa y completa los datos faltantes.
                        </div>

                        <!-- Datos personales -->
                        <div class="flex flex-col gap-2.5">
                            <p class="section-label">Datos personales</p>
                            <div class="grid grid-cols-2 gap-3 max-[480px]:grid-cols-1">
                                <div class="flex flex-col gap-1">
                                    <label for="mensualidad-nombres" class="field-label">Nombres <span
                                            class="text-red-400">*</span></label>
                                    <input id="mensualidad-nombres" ref="inputNombres" v-model="form.Nombres"
                                        type="text" class="field-input" maxlength="100" />
                                </div>
                                <div class="flex flex-col gap-1">
                                    <label for="mensualidad-apellidos" class="field-label">Apellidos <span
                                            class="text-red-400">*</span></label>
                                    <input id="mensualidad-apellidos" v-model="form.Apellidos" type="text"
                                        class="field-input" maxlength="100" />
                                </div>
                                <div class="flex flex-col gap-1">
                                    <label for="mensualidad-telefono" class="field-label">Teléfono <span
                                            class="text-red-400">*</span></label>
                                    <input id="mensualidad-telefono" v-model="form.Telefono" type="tel"
                                        class="field-input" maxlength="15"
                                        @input="form.Telefono = form.Telefono.replace(/\D/g, '')" />
                                </div>
                                <div class="flex flex-col gap-1">
                                    <label for="mensualidad-email" class="field-label">Correo electrónico <span
                                            class="text-red-400">*</span></label>
                                    <input id="mensualidad-email" v-model="form.Email" type="email" class="field-input"
                                        maxlength="100" />
                                </div>
                            </div>
                        </div>

                        <!-- Vehículos -->
                        <div class="flex flex-col gap-2.5">
                            <p class="section-label">Vehículos</p>
                            <div v-if="placasBloqueadas"
                                class="flex items-start gap-2 px-3 py-2.5 rounded-xl text-[0.75rem] font-semibold bg-amber-50 text-amber-800 border-[1.5px] border-amber-200 leading-snug">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="#92400e"
                                    viewBox="0 0 24 24" class="shrink-0 mt-0.5">
                                    <path
                                        d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
                                </svg>
                                <span>Tu mensualidad está vigente — las placas no se pueden modificar. Si necesitas
                                    cambiarlas, hazlo desde el portal.</span>
                            </div>

                            <div class="flex flex-col gap-2.5">
                                <div v-for="(_, idx) in form.placas" :key="idx" class="flex flex-col gap-1">
                                    <label :for="`mensualidad-placa-${idx}`" class="field-label">
                                        Placa {{ idx + 1 }}{{ idx === 0 ? ' *' : '' }}
                                    </label>
                                    <div class="flex gap-2 items-center">
                                        <input :id="`mensualidad-placa-${idx}`" v-model="form.placas[idx]" type="text"
                                            class="field-input placa-input flex-1" maxlength="6"
                                            :disabled="placasBloqueadas"
                                            @input="form.placas[idx] = form.placas[idx].toUpperCase()" />
                                        <button v-if="idx > 0 && !placasBloqueadas" type="button"
                                            @click="form.placas.splice(idx, 1)"
                                            class="w-8 h-8 rounded-[10px] shrink-0 flex items-center justify-center bg-red-100 text-red-600 border-none cursor-pointer transition-all hover:bg-red-600 hover:text-white">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11"
                                                fill="currentColor" viewBox="0 0 24 24">
                                                <path
                                                    d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                                <button v-if="form.placas.length < 2 && !placasBloqueadas" type="button"
                                    @click="form.placas.push('')"
                                    class="flex items-center gap-1.5 w-fit text-[0.72rem] font-black text-[#0D291C] bg-transparent border-none cursor-pointer p-0 transition-colors hover:text-[#299261]">
                                    <span
                                        class="w-5 h-5 rounded-lg bg-[#0D291C] flex items-center justify-center shrink-0 shadow-[0_2px_0_#051510]">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="#7FD344"
                                            viewBox="0 0 24 24">
                                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                                        </svg>
                                    </span>
                                    Agregar otra placa
                                </button>
                            </div>
                        </div>

                        <!-- Términos -->
                        <label class="flex items-start gap-2.5 cursor-pointer select-none">
                            <div class="relative flex-shrink-0 mt-0.5">
                                <input v-model="aceptoTerminos" type="checkbox" class="sr-only" />
                                <div class="w-4 h-4 rounded-[5px] border-2 flex items-center justify-center transition-all"
                                    :class="aceptoTerminos ? 'bg-[#0D291C] border-[#0D291C]' : 'bg-white border-gray-300'">
                                    <svg v-if="aceptoTerminos" xmlns="http://www.w3.org/2000/svg" width="9" height="9"
                                        fill="#7FD344" viewBox="0 0 24 24">
                                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                    </svg>
                                </div>
                            </div>
                            <span class="text-[0.72rem] font-semibold text-gray-500 leading-snug">
                                He leído y acepto los
                                <a href="/terminos" target="_blank" class="font-black text-[#299261] hover:underline">
                                    Términos y condiciones
                                </a>
                                y la
                                <a href="/privacidad" target="_blank" class="font-black text-[#299261] hover:underline">
                                    Política de privacidad
                                </a>
                            </span>
                        </label>

                        <!-- Documento duplicado -->
                        <Transition name="fade">
                            <div v-if="errSubmit === '409'"
                                class="px-4 py-3.5 rounded-[14px] bg-amber-50 border-[1.5px] border-yellow-200 shadow-[0_3px_0_#fcd34d]">
                                <p class="text-[0.8rem] font-black text-amber-800 leading-tight">Este documento ya está
                                    registrado</p>
                                <p class="text-[0.72rem] font-semibold text-amber-700 mt-1 leading-snug">
                                    No se pudo agregar la mensualidad con el documento
                                    <strong>{{ form.Documento }}</strong>.
                                </p>
                                <button type="button" @click="habilitarEdicionDoc"
                                    class="mt-3 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-[10px] text-[0.72rem] font-black text-amber-800 bg-white border-[1.5px] border-yellow-200 cursor-pointer transition-colors hover:border-amber-400">
                                    Corregir documento
                                </button>
                            </div>
                        </Transition>

                        <!-- Correo duplicado -->
                        <Transition name="fade">
                            <div v-if="errSubmit === '409_email'"
                                class="px-4 py-3.5 rounded-[14px] bg-blue-50 border-[1.5px] border-blue-200 shadow-[0_3px_0_#bfdbfe]">
                                <p class="text-[0.8rem] font-black text-blue-900 leading-tight">Este correo ya está
                                    registrado</p>
                                <p class="text-[0.72rem] font-semibold text-blue-700 mt-1 leading-snug">
                                    El correo <strong>{{ form.Email }}</strong> ya está registrado. Usa otro correo para
                                    continuar.
                                </p>
                                <button type="button" @click="form.Email = ''; errSubmit = ''"
                                    class="mt-3 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-[10px] text-[0.72rem] font-black text-blue-800 bg-white border-[1.5px] border-blue-200 cursor-pointer transition-colors hover:border-blue-400">
                                    Cambiar correo
                                </button>
                            </div>
                        </Transition>

                        <!-- Error genérico -->
                        <Transition name="fade">
                            <div v-if="errSubmit && errSubmit !== '409' && errSubmit !== '409_email'" role="alert"
                                class="flex items-start gap-2 px-3 py-2.5 rounded-xl text-[0.77rem] font-bold bg-red-50 text-red-600 border-[1.5px] border-red-200">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor"
                                    viewBox="0 0 24 24" class="shrink-0 mt-0.5">
                                    <path
                                        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                                </svg>
                                {{ errSubmit }}
                            </div>
                        </Transition>
                    </div>
                </Transition>
            </div>
        </template>
    </BaseModal>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { showError, showSuccess } from '@/utils/swal'
import BaseModal from '@/components/modals/BaseModal.vue'
import MensualidadesService from '@/api/services/mensualidades.service'
import SedesService from '@/api/services/sedes.service'
import ComunidadUccService from '@/api/services/comunidadUcc.service'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
    modelValue: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue', 'confirmado'])

const authStore = useAuthStore()
const paso = ref(1)
const sedes = ref([])
const loadingSedes = ref(false)
const sedeSeleccionada = ref(null)
const guardando = ref(false)
const inputNombres = ref(null)
const aceptoTerminos = ref(false)

const buscandoDoc = ref(false)
const formularioListo = ref(false)
const usuarioEncontrado = ref(false)
const editandoDoc = ref(false)
const errSubmit = ref('')
const msgDoc = ref('')
const esEstudiante = ref(null)
const tipoUcc = ref(null)
const buscandoCodigoUcc = ref(false)
const msgCodigoUcc = ref('')
const uccEncontrado = ref(false)
const mensualidadData = ref(null)

const LIMITE_BUSQUEDAS = 4
const busquedasRealizadas = ref(0)
const documentosBuscados = ref(new Set())
const bloqueado = ref(false)

let docTimer = null
let codigoUccTimer = null

const form = reactive({
    Documento: '',
    Nombres: '',
    Apellidos: '',
    Telefono: '',
    Email: '',
    CodigoEstudianteUCC: '',
    placas: [''],
})

const isOpen = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', v)
})

const idSede = computed(() => Number(sedeSeleccionada.value?.IdEstacionamiento))
const esSede24 = computed(() => idSede.value === 24)
const esSedeRestringida = computed(() => [22, 29, 28, 8, 9, 10, 11, 12].includes(idSede.value))

const confirmDeshabilitado = computed(() => {
    if (guardando.value || buscandoDoc.value) return true
    if (paso.value === 1) return !sedeSeleccionada.value
    return !formularioListo.value || bloqueado.value
})

const placasBloqueadas = computed(() => {
    if (!usuarioEncontrado.value) return false
    const fechaFin = mensualidadData.value?.fechaFin
    if (!fechaFin) return false
    return new Date(fechaFin) > new Date()
})

const getDatosAuth = () => {
    const u = authStore.user
    return {
        Documento: String(u?.documento ?? u?.Documento ?? ''),
        Telefono: String(u?.telefono ?? u?.Telefono ?? ''),
        Email: String(u?.email ?? u?.Email ?? ''),
    }
}

const detectarTipoVehiculo = (placa) => {
    if (!placa) return null
    const p = placa.trim().toUpperCase()
    if (/^[A-Z]{3}[0-9]{3}$/.test(p)) return 1
    if (/^[A-Z]{3}[0-9]{2}[A-Z]$/.test(p)) return 2
    if (/^[A-Z]{3}[0-9]{2}$/.test(p)) return 2
    return null
}

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const enfocarNombres = () => nextTick(() => inputNombres.value?.focus())

const limpiarCamposUcc = () => {
    form.Nombres = ''
    form.Apellidos = ''
    form.Email = getDatosAuth().Email
}

const limpiarCampos = () => {
    const contacto = getDatosAuth()
    Object.assign(form, {
        Nombres: '',
        Apellidos: '',
        Telefono: contacto.Telefono,
        Email: contacto.Email,
        CodigoEstudianteUCC: '',
        placas: [''],
    })
    esEstudiante.value = null
    tipoUcc.value = null
    buscandoCodigoUcc.value = false
    msgCodigoUcc.value = ''
    uccEncontrado.value = false
    clearTimeout(codigoUccTimer)
}

const resetearFormulario = () => {
    clearTimeout(docTimer)
    clearTimeout(codigoUccTimer)
    Object.assign(form, {
        Documento: '',
        Nombres: '',
        Apellidos: '',
        Telefono: '',
        Email: '',
        CodigoEstudianteUCC: '',
        placas: [''],
    })
    buscandoDoc.value = false
    formularioListo.value = false
    usuarioEncontrado.value = false
    editandoDoc.value = false
    errSubmit.value = ''
    msgDoc.value = ''
    esEstudiante.value = null
    tipoUcc.value = null
    buscandoCodigoUcc.value = false
    msgCodigoUcc.value = ''
    uccEncontrado.value = false
    mensualidadData.value = null
    busquedasRealizadas.value = 0
    documentosBuscados.value = new Set()
    bloqueado.value = false
    aceptoTerminos.value = false
}

const resetear = () => {
    resetearFormulario()
    paso.value = 1
    sedeSeleccionada.value = null
    guardando.value = false
}

const volverASedes = () => {
    resetearFormulario()
    paso.value = 1
}

const habilitarEdicionDoc = () => {
    if (bloqueado.value) return
    formularioListo.value = false
    usuarioEncontrado.value = false
    editandoDoc.value = true
    msgDoc.value = ''
    errSubmit.value = ''
    mensualidadData.value = null
    limpiarCampos()
}

const onDocumentoInput = () => {
    if (bloqueado.value) return
    clearTimeout(docTimer)
    formularioListo.value = false
    usuarioEncontrado.value = false
    mensualidadData.value = null
    msgDoc.value = ''
    errSubmit.value = ''
    const doc = form.Documento.replace(/\D/g, '')
    form.Documento = doc
    if (doc.length >= 5) docTimer = setTimeout(() => buscarDocumento(doc), 1600)
}

const buscarDocumento = async (doc) => {
    if (!doc || !idSede.value) return
    if (!documentosBuscados.value.has(doc)) {
        if (busquedasRealizadas.value >= LIMITE_BUSQUEDAS) {
            bloqueado.value = true
            msgDoc.value = '⚠ Demasiados intentos. Cierra el modal y vuelve a intentarlo.'
            return
        }
        busquedasRealizadas.value++
        documentosBuscados.value.add(doc)
    }

    buscandoDoc.value = true
    editandoDoc.value = false
    errSubmit.value = ''

    try {
        const res = await MensualidadesService.getDesdeApiSede(idSede.value, doc)
        const esError = res?.error === true || res?.success === false || res?.statusCode >= 400

        if (esError) {
            usuarioEncontrado.value = false
            mensualidadData.value = null
            limpiarCampos()
            if (esSedeRestringida.value) {
                msgDoc.value = 'Disculpa, no tienes mensualidad vigente en esta sede. Por favor, dirígete con el operador del parqueadero'
                formularioListo.value = false
            } else {
                msgDoc.value = 'No se encontró mensualidad activa — completa el formulario'
                formularioListo.value = true
                enfocarNombres()
            }
            return
        }

        const d = res.data ?? res
        const contacto = getDatosAuth()
        mensualidadData.value = d
        usuarioEncontrado.value = true
        esEstudiante.value = false
        tipoUcc.value = null

        const partes = (d.nombreApellidos ?? '').trim().split(/\s+/)
        const mitad = Math.ceil(partes.length / 2)
        Object.assign(form, {
            Documento: String(d.documento ?? doc),
            Nombres: partes.slice(0, mitad).join(' '),
            Apellidos: partes.slice(mitad).join(' '),
            Telefono: d.telefono || contacto.Telefono,
            Email: d.email || contacto.Email,
            CodigoEstudianteUCC: '',
            placas: [d.placa1, d.placa2, d.placa3, d.placa4, d.placa5]
                .map(p => (p === null || p === undefined || p === 'null') ? '' : p)
                .filter((p, i) => i === 0 || p !== ''),
        })

        if (form.placas.length === 0) form.placas = ['']
        msgDoc.value = '✓ Mensualidad encontrada — completa los datos faltantes'
        formularioListo.value = true
        enfocarNombres()
    } catch {
        mensualidadData.value = null
        usuarioEncontrado.value = false
        limpiarCampos()
        if (esSedeRestringida.value) {
            msgDoc.value = 'Disculpa, no tienes mensualidad vigente en esta sede. Por favor, dirígete con el operador del parqueadero'
            formularioListo.value = false
        } else {
            msgDoc.value = 'No se pudo verificar — completa el formulario manualmente'
            formularioListo.value = true
            enfocarNombres()
        }
    } finally {
        buscandoDoc.value = false
    }
}

const seleccionarComunidadUcc = (valor) => {
    esEstudiante.value = valor
    form.CodigoEstudianteUCC = ''
    tipoUcc.value = null
    buscandoCodigoUcc.value = false
    msgCodigoUcc.value = ''
    uccEncontrado.value = false
    clearTimeout(codigoUccTimer)
}

const seleccionarTipoUcc = (tipo) => {
    tipoUcc.value = tipo
    form.CodigoEstudianteUCC = ''
    uccEncontrado.value = false
    msgCodigoUcc.value = ''
    buscandoCodigoUcc.value = false
    clearTimeout(codigoUccTimer)
}

const onCodigoUccInput = () => {
    clearTimeout(codigoUccTimer)
    uccEncontrado.value = false
    msgCodigoUcc.value = ''
    buscandoCodigoUcc.value = false

    const codigo = (form.CodigoEstudianteUCC ?? '').trim()
    if (!codigo || codigo.length < 3) {
        limpiarCamposUcc()
        return
    }
    if (!tipoUcc.value || !esSede24.value || esEstudiante.value !== true) return
    codigoUccTimer = setTimeout(() => buscarCodigoUcc(codigo), 2200)
}

const buscarCodigoUcc = async (codigo) => {
    buscandoCodigoUcc.value = true
    uccEncontrado.value = false
    msgCodigoUcc.value = ''

    try {
        const tipo = tipoUcc.value === 'Estudiante' ? 'estudiante' : 'empleado'
        const res = await ComunidadUccService.getDetalle(codigo, tipo)
        const esError = res?.error === true || res?.success === false || res?.statusCode >= 400

        if (esError || !res) {
            msgCodigoUcc.value = 'No se encontró información con este código.'
            limpiarCamposUcc()
            return
        }

        const d = res.data ?? res
        const nombreApellidos = d.NombreApellidos ?? d.nombreApellidos ?? ''
        const partes = nombreApellidos.trim().split(/\s+/)
        if (partes.length === 0 || !partes[0]) {
            msgCodigoUcc.value = 'No se encontró información con este código.'
            limpiarCamposUcc()
            return
        }

        const mitad = Math.ceil(partes.length / 2)
        form.Nombres = partes.slice(0, mitad).join(' ')
        form.Apellidos = partes.slice(mitad).join(' ')
        const correo = d.Correo ?? d.correo ?? d.Email ?? d.email ?? ''
        if (correo) form.Email = correo

        uccEncontrado.value = true
        msgCodigoUcc.value = '✓ Datos encontrados — revisa y completa la mensualidad.'
    } catch {
        msgCodigoUcc.value = 'No se pudo verificar el código. Intenta de nuevo.'
        limpiarCamposUcc()
    } finally {
        buscandoCodigoUcc.value = false
    }
}

const validarFormulario = () => {
    errSubmit.value = ''
    if (!form.Documento || !form.Nombres.trim() || !form.Apellidos.trim()) {
        errSubmit.value = 'Nombre, apellidos y documento son obligatorios.'
        return false
    }
    if (!form.Telefono || form.Telefono.length < 7) {
        errSubmit.value = 'Ingresa un teléfono de contacto válido.'
        return false
    }
    if (!form.Email || !emailValido(form.Email)) {
        errSubmit.value = 'Ingresa un correo electrónico válido.'
        return false
    }
    if (!placasBloqueadas.value) {
        if (!form.placas[0]?.trim()) {
            errSubmit.value = 'Ingresa al menos la placa principal del vehículo.'
            return false
        }
        if (detectarTipoVehiculo(form.placas[0]) === null) {
            errSubmit.value = 'El formato de la placa principal no es válido (ej: ABC123 carro · ABC12D o ABC12 moto).'
            return false
        }
    }
    if (esSede24.value && esEstudiante.value === null) {
        errSubmit.value = 'Indica si eres comunidad UCC o no.'
        return false
    }
    if (esSede24.value && esEstudiante.value === true && !tipoUcc.value) {
        errSubmit.value = 'Selecciona si eres Estudiante o Empleado UCC.'
        return false
    }
    if (esSede24.value && esEstudiante.value === true && !form.CodigoEstudianteUCC) {
        errSubmit.value = `Ingresa tu código de ${tipoUcc.value.toLowerCase()} UCC.`
        return false
    }
    if (!aceptoTerminos.value) {
        errSubmit.value = 'Debes aceptar los términos y condiciones para continuar.'
        return false
    }
    return true
}

const buildPayload = (esOld) => {
    const m = mensualidadData.value
    const placas = form.placas.map(p => p?.trim().toUpperCase() || null)

    return {
        Documento: Number(form.Documento),
        Nombres: form.Nombres.trim(),
        Apellidos: form.Apellidos.trim(),
        IdTarjeta: m?.idTarjeta ?? null,
        Telefono: form.Telefono.trim(),
        Email: form.Email.trim(),
        IdEstacionamiento: idSede.value,
        Estado: true,
        Sincronizacion: m?.sincronizacion ?? false,
        Old: esOld,
        IdAutorizacion: m?.idAutorizacion ?? null,
        FechaInicio: esOld ? (m?.fechaInicio ?? null) : null,
        FechaFin: esOld ? (m?.fechaFin ?? null) : null,
        Placa1: placas[0] ?? null,
        Placa2: placas[1] ?? null,
        Placa3: placas[2] ?? null,
        Placa4: placas[3] ?? null,
        Placa5: placas[4] ?? null,
        EstudianteUcc: esSede24.value ? esEstudiante.value === true : false,
        CodigoEstudianteUCC: esSede24.value && esEstudiante.value === true ? form.CodigoEstudianteUCC.trim() : '',
        TipoUcc: esSede24.value ? (tipoUcc.value ?? '') : '',
    }
}

const confirmar = async () => {
    if (!validarFormulario()) return
    if (esSedeRestringida.value && !mensualidadData.value) {
        errSubmit.value = 'Disculpa, no tienes mensualidad vigente en esta sede. Por favor, dirígete con el operador del parqueadero'
        return
    }

    guardando.value = true
    errSubmit.value = ''

    try {
        const payload = buildPayload(!!mensualidadData.value)
        const res = await MensualidadesService.agregarMensualidad(payload)

        if (res?.error) {
            const status = res.status
            const msg = res.data?.message ?? ''
            const msgStr = Array.isArray(msg) ? msg.join(', ') : msg

            if (status === 409) {
                if (msgStr.toLowerCase().includes('email') || msgStr.toLowerCase().includes('correo')) {
                    errSubmit.value = '409_email'
                } else if (msgStr.toLowerCase().includes('documento') || msgStr.toLowerCase().includes('usuario')) {
                    errSubmit.value = '409'
                } else {
                    showError({ status, data: res.data })
                }
            } else {
                errSubmit.value = msgStr || 'Error al agregar la mensualidad. Intenta de nuevo.'
                showError({ status, data: res.data })
            }
            return
        }

        await showSuccess('¡Mensualidad agregada!', 'Ya aparece en tu listado.')
        emit('confirmado')
        isOpen.value = false
    } catch (e) {
        showError({ status: e?.response?.status, data: e?.response?.data })
    } finally {
        guardando.value = false
    }
}

const irPaso2 = () => {
    if (!sedeSeleccionada.value) return
    resetearFormulario()
    const contacto = getDatosAuth()
    form.Telefono = contacto.Telefono
    form.Email = contacto.Email
    editandoDoc.value = true
    paso.value = 2
}

const manejarConfirmacion = () => {
    if (paso.value === 1) {
        irPaso2()
    } else {
        confirmar()
    }
}

watch(() => props.modelValue, async (v) => {
    if (v) {
        await cargarSedes()
    } else {
        resetear()
    }
})

const cargarSedes = async () => {
    if (sedes.value.length) return
    loadingSedes.value = true
    try {
        const res = await SedesService.getAll()
        sedes.value = (Array.isArray(res) ? res : []).filter(s => s.Estado)
    } catch {
        sedes.value = []
    } finally {
        loadingSedes.value = false
    }
}

onBeforeUnmount(() => {
    clearTimeout(docTimer)
    clearTimeout(codigoUccTimer)
})
</script>

<style scoped>
.field-input {
    width: 100%;
    box-sizing: border-box;
    border: 1.5px solid #e8ecf0;
    border-radius: 12px;
    padding: 11px 14px;
    font-size: 0.85rem;
    color: #0D291C;
    background: #f7f8fa;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}

.field-input:focus {
    border-color: #299261;
    background: white;
    box-shadow: 0 0 0 3px rgba(41, 146, 97, 0.1);
}

.field-input:disabled {
    background: #f3f4f6;
    color: #9ca3af;
    cursor: not-allowed;
}

.field-label {
    font-size: 0.63rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #374151;
    padding-left: 2px;
}

.section-label {
    font-size: 0.6rem;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #0D291C;
    opacity: 0.6;
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 5px;
    margin: 0;
}

.placa-input {
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-weight: 600;
}

.choice-btn {
    flex: 1;
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 0.68rem;
    font-weight: 700;
    cursor: pointer;
    border: 1.5px solid #d1d5db;
    background: white;
    color: #6b7280;
    transition: all 0.15s;
}

.choice-btn:hover {
    border-color: #299261;
    color: #299261;
}

.choice-btn--on {
    background: #0D291C;
    color: #7FD344;
    border-color: #0D291C;
    box-shadow: 0 3px 0 #051510;
}

.spinner-sm {
    display: inline-block;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    border: 2px solid rgba(41, 146, 97, 0.3);
    border-top-color: #299261;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s, transform 0.2s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: translateY(-5px);
}

.reveal-enter-active {
    transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.34, 1.2, 0.64, 1);
}

.reveal-leave-active {
    transition: opacity 0.15s ease;
}

.reveal-enter-from {
    opacity: 0;
    transform: translateY(10px);
}

.reveal-leave-to {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .spinner-sm {
        animation: none;
    }

    .fade-enter-active,
    .fade-leave-active,
    .reveal-enter-active,
    .reveal-leave-active {
        transition: none;
    }
}
</style>
