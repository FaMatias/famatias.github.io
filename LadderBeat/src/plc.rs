// Motor PLC de LadderBeat.
// Compila a WebAssembly (wasm32-unknown-unknown) sin dependencias.
// La interfaz TypeScript escribe el programa y las entradas en memoria
// compartida como enteros i32 y llama a scan(dt_ms) en cada ciclo.
//
// Mapa de variables: 0..7 = I0..I7, 8..15 = M0..M7, 16..23 = Q0..Q7.
// Elementos: 0 vacío, 1 contacto NA, 2 contacto NC, 3 TON, 4 TOF,
//            5 CTU, 6 R_TRIG (flanco ascendente), 7 F_TRIG (descendente).
// Bobinas: 0 normal, 1 SET, 2 RESET.

pub const MAX_RUNGS: usize = 12;
pub const MAX_BRANCHES: usize = 3;
pub const MAX_ELEMS: usize = 5;
pub const VARS: usize = 24;

// Programa: por rung [coil_var, coil_kind, n_branches] y por elemento
// [kind, var, preset, aux_var].
pub const PROG_INTS: usize = MAX_RUNGS * (3 + MAX_BRANCHES * MAX_ELEMS * 4);
// Estado: variables + por elemento [acc_ms, prev_in, done, count].
pub const STATE_INTS: usize = VARS + MAX_RUNGS * MAX_BRANCHES * MAX_ELEMS * 4;
// Salida visual: por rung potencia + por elemento conducción.
pub const VIEW_INTS: usize = MAX_RUNGS * (1 + MAX_BRANCHES * MAX_ELEMS);

static mut PROG: [i32; PROG_INTS] = [0; PROG_INTS];
static mut STATE: [i32; STATE_INTS] = [0; STATE_INTS];
static mut VIEW: [i32; VIEW_INTS] = [0; VIEW_INTS];

#[no_mangle]
pub extern "C" fn prog_ptr() -> *mut i32 {
    unsafe { core::ptr::addr_of_mut!(PROG) as *mut i32 }
}
#[no_mangle]
pub extern "C" fn state_ptr() -> *mut i32 {
    unsafe { core::ptr::addr_of_mut!(STATE) as *mut i32 }
}
#[no_mangle]
pub extern "C" fn view_ptr() -> *mut i32 {
    unsafe { core::ptr::addr_of_mut!(VIEW) as *mut i32 }
}
#[no_mangle]
pub extern "C" fn reset_state() {
    unsafe {
        let s = &mut *core::ptr::addr_of_mut!(STATE);
        for v in s.iter_mut() { *v = 0; }
        let w = &mut *core::ptr::addr_of_mut!(VIEW);
        for v in w.iter_mut() { *v = 0; }
    }
}

fn var(state: &[i32], idx: i32) -> bool {
    if idx < 0 || idx as usize >= VARS { return false; }
    state[idx as usize] != 0
}

/// Un ciclo de scan completo: lee entradas (ya escritas en STATE[0..8]),
/// ejecuta los rungs en orden y actualiza M/Q en el mismo STATE.
#[no_mangle]
pub extern "C" fn scan(dt_ms: i32) {
    let dt = dt_ms.clamp(1, 1000);
    unsafe {
        let prog = &*core::ptr::addr_of!(PROG);
        let state = &mut *core::ptr::addr_of_mut!(STATE);
        let view = &mut *core::ptr::addr_of_mut!(VIEW);
        run_scan(prog, state, view, dt);
    }
}

pub fn run_scan(prog: &[i32], state: &mut [i32], view: &mut [i32], dt: i32) {
    let rung_stride = 3 + MAX_BRANCHES * MAX_ELEMS * 4;
    for r in 0..MAX_RUNGS {
        let base = r * rung_stride;
        let coil_var = prog[base];
        let coil_kind = prog[base + 1];
        let n_branches = prog[base + 2].clamp(0, MAX_BRANCHES as i32) as usize;
        let mut rung_power = false;
        for b in 0..MAX_BRANCHES {
            let mut power = b < n_branches;
            let mut any = false;
            for e in 0..MAX_ELEMS {
                let eb = base + 3 + (b * MAX_ELEMS + e) * 4;
                let kind = prog[eb];
                let v = prog[eb + 1];
                let preset = prog[eb + 2];
                let aux = prog[eb + 3];
                let sb = VARS + ((r * MAX_BRANCHES + b) * MAX_ELEMS + e) * 4;
                let vb = r * (1 + MAX_BRANCHES * MAX_ELEMS) + 1 + b * MAX_ELEMS + e;
                if kind == 0 || b >= n_branches {
                    view[vb] = 0;
                    continue;
                }
                any = true;
                let input = power;
                let out = match kind {
                    1 => input && var(state, v),          // NA
                    2 => input && !var(state, v),         // NC
                    3 => {                                 // TON
                        if input {
                            state[sb] = (state[sb] + dt).min(preset.max(0));
                        } else {
                            state[sb] = 0;
                        }
                        state[sb + 2] = (input && state[sb] >= preset.max(0)) as i32;
                        state[sb + 2] != 0
                    }
                    4 => {                                 // TOF
                        if input {
                            state[sb] = 0;
                            state[sb + 2] = 1;
                        } else if state[sb + 2] != 0 {
                            state[sb] += dt;
                            if state[sb] >= preset.max(0) { state[sb + 2] = 0; }
                        }
                        state[sb + 2] != 0
                    }
                    5 => {                                 // CTU
                        if var(state, aux) {
                            state[sb + 3] = 0;
                        } else if input && state[sb + 1] == 0 {
                            state[sb + 3] += 1;
                        }
                        state[sb + 1] = input as i32;
                        state[sb + 2] = (state[sb + 3] >= preset.max(1)) as i32;
                        // La salida del bloque es su bit done: se mantiene
                        // hasta el reset, como la Q de un CTU real.
                        state[sb + 2] != 0
                    }
                    6 => {                                 // R_TRIG
                        let o = input && state[sb + 1] == 0;
                        state[sb + 1] = input as i32;
                        o
                    }
                    7 => {                                 // F_TRIG
                        let o = !input && state[sb + 1] != 0;
                        state[sb + 1] = input as i32;
                        o
                    }
                    _ => false,
                };
                view[vb] = out as i32;
                power = out;
            }
            if any && power { rung_power = true; }
        }
        view[r * (1 + MAX_BRANCHES * MAX_ELEMS)] = rung_power as i32;
        if coil_var >= 8 && (coil_var as usize) < VARS {
            match coil_kind {
                1 => { if rung_power { state[coil_var as usize] = 1; } }  // SET
                2 => { if rung_power { state[coil_var as usize] = 0; } }  // RESET
                _ => state[coil_var as usize] = rung_power as i32,          // normal
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn blank() -> (Vec<i32>, Vec<i32>, Vec<i32>) {
        (vec![0; PROG_INTS], vec![0; STATE_INTS], vec![0; VIEW_INTS])
    }
    fn rung(p: &mut [i32], r: usize, coil: i32, kind: i32, branches: usize) {
        let b = r * (3 + MAX_BRANCHES * MAX_ELEMS * 4);
        p[b] = coil; p[b + 1] = kind; p[b + 2] = branches as i32;
    }
    fn elem(p: &mut [i32], r: usize, br: usize, e: usize, kind: i32, v: i32, preset: i32, aux: i32) {
        let b = r * (3 + MAX_BRANCHES * MAX_ELEMS * 4) + 3 + (br * MAX_ELEMS + e) * 4;
        p[b] = kind; p[b + 1] = v; p[b + 2] = preset; p[b + 3] = aux;
    }
    #[test]
    fn contacto_na_y_nc() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 16, 0, 1); elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        rung(&mut p, 1, 17, 0, 1); elem(&mut p, 1, 0, 0, 2, 0, 0, 0);
        s[0] = 1; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 1); assert_eq!(s[17], 0);
        s[0] = 0; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 0); assert_eq!(s[17], 1);
    }
    #[test]
    fn rama_paralelo_es_or() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 16, 0, 2);
        elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        elem(&mut p, 0, 1, 0, 1, 1, 0, 0);
        s[1] = 1; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 1);
    }
    #[test]
    fn set_y_reset_memoria() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 21, 1, 1); elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        rung(&mut p, 1, 21, 2, 1); elem(&mut p, 1, 0, 0, 1, 1, 0, 0);
        s[0] = 1; run_scan(&p, &mut s, &mut w, 10); assert_eq!(s[21], 1);
        s[0] = 0; run_scan(&p, &mut s, &mut w, 10); assert_eq!(s[21], 1);
        s[1] = 1; run_scan(&p, &mut s, &mut w, 10); assert_eq!(s[21], 0);
    }
    #[test]
    fn ton_espera_preset() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 16, 0, 1);
        elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        elem(&mut p, 0, 0, 1, 3, 0, 100, 0);
        s[0] = 1;
        for _ in 0..9 { run_scan(&p, &mut s, &mut w, 10); }
        assert_eq!(s[16], 0);
        run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 1);
        s[0] = 0; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 0);
    }
    #[test]
    fn tof_mantiene_salida() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 16, 0, 1);
        elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        elem(&mut p, 0, 0, 1, 4, 0, 50, 0);
        s[0] = 1; run_scan(&p, &mut s, &mut w, 10); assert_eq!(s[16], 1);
        s[0] = 0;
        for _ in 0..4 { run_scan(&p, &mut s, &mut w, 10); }
        assert_eq!(s[16], 1);
        run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 0);
    }
    #[test]
    fn ctu_cuenta_flancos_y_resetea() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 16, 0, 1);
        elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        elem(&mut p, 0, 0, 1, 5, 0, 3, 1); // reset con I1
        for _ in 0..2 { s[0] = 1; run_scan(&p, &mut s, &mut w, 10); s[0] = 0; run_scan(&p, &mut s, &mut w, 10); }
        assert_eq!(s[16], 0);
        s[0] = 1; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 1);
        s[1] = 1; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 0);
    }
    #[test]
    fn flancos_un_solo_scan() {
        let (mut p, mut s, mut w) = blank();
        rung(&mut p, 0, 16, 0, 1);
        elem(&mut p, 0, 0, 0, 1, 0, 0, 0);
        elem(&mut p, 0, 0, 1, 6, 0, 0, 0);
        rung(&mut p, 1, 17, 0, 1);
        elem(&mut p, 1, 0, 0, 1, 0, 0, 0);
        elem(&mut p, 1, 0, 1, 7, 0, 0, 0);
        s[0] = 1; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 1); assert_eq!(s[17], 0);
        run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[16], 0);
        s[0] = 0; run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[17], 1);
        run_scan(&p, &mut s, &mut w, 10);
        assert_eq!(s[17], 0);
    }
}
