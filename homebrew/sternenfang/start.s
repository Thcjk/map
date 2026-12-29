@ Startcode: GBA-Kopfdaten (ohne Nintendo-Logo) und Sprung zu main()
    .section .init,"ax"
    .arm
    .global _start
_start:
    b start_code
    .space 156                  @ Platz des Logos, bewusst leer
    .ascii "STERNENFANG "       @ Titel, 12 Zeichen
    .ascii "SFNG"               @ Spielcode
    .ascii "00"
    .byte 0x96                  @ fester Wert laut GBA-Kopfformat
    .space 13
start_code:
    ldr sp, =0x03007F00
    ldr r0, =_data_rom          @ Variablen vom Modul in den Speicher kopieren
    ldr r1, =_data_start
    ldr r2, =_data_end
1:  cmp r1, r2
    ldrlt r3, [r0], #4
    strlt r3, [r1], #4
    blt 1b
    ldr r1, =_bss_start
    ldr r2, =_bss_end
    mov r3, #0
2:  cmp r1, r2
    strlt r3, [r1], #4
    blt 2b
    ldr r0, =main
    mov lr, pc
    bx r0
3:  b 3b
    .pool
