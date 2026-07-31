"use strict";

/* SNAPSHOT 2 — KERNEL PANIC */

export function runSnapshot2(fsm, sched) {
  const boot = document.getElementById("boot");
  boot.innerHTML = `<div class="snap-terminal crash"><pre id="snap-pre"></pre></div>`;
  const pre = document.getElementById("snap-pre");

  const lines = [
    '<span class="trace">[  0.000001] Linux version 6.8.0-hugohdev (gcc 13.2.0)</span>',
    '<span class="trace">[  0.000001] Command line: BOOT_IMAGE=/vmlinuz root=UUID=a1b2c3d4</span>',
    '<span class="trace">[  0.000001] BIOS-provided physical RAM map:</span>',
    '<span class="trace">[  0.000001] BIOS-e820: [mem 0x0000000000000000-0x000000000009fbff] usable</span>',
    '<span class="trace">[  0.000001] NX (Execute Disable) protection: active</span>',
    '<span class="trace">[  0.000100] SMBIOS 3.0.0 present (dells)</span>',
    '<span class="trace">[  0.000200] tsc: Fast TSC calibration using PM timer</span>',
    '<span class="trace">[  0.001200] Calibrating delay loop... 4789.24 BogoMIPS (lpj=2394624)</span>',
    '<span class="trace">[  0.002100] CPU: Intel Core i5-8250U @ 1.60GHz (fam: 06, model: 8e, stepping: 0a)</span>',
    '<span class="trace">[  0.003400] Memory: 16148256k/16777216k available</span>',
    '<span class="trace">[  0.004100] NR_CPUS:256 nr_cpumask_bits:256 nr_cpu_ids:8 nr_node_ids:1</span>',
    '<span class="trace">[  0.004500] smpboot: Booting Node   0, CPUs:    0  1  2  3</span>',
    '<span class="trace">[  0.010200] x86/mm: Memory block size: 128MB</span>',
    '<span class="trace">[  0.011000] PM: Registering ACPI NVS region [mem 0x7a8d3000-0x7a8f2fff] (131072 bytes)</span>',
    '<span class="trace">[  0.012400] e820: update [mem 0x7a800000-0x7a8fffff] usable ==> usable</span>',
    '<span class="trace">[  0.014000] pci 0000:00:1f.2: [8086:9d2f] type 00 class 0x0c0330</span>',
    '<span class="trace">[  0.014200] pci 0000:00:1f.3: [8086:9d71] type 00 class 0x040300</span>',
    '<span class="trace">[  0.014400] pci 0000:00:1f.4: [8086:9d23] type 00 class 0x0c0500</span>',
    "",
    '<span class="trace">[  0.082000] BUG: unable to handle page fault at ffffffff82345678</span>',
    '<span class="trace">[  0.082100] PGD 0 P4D 0</span>',
    '<span class="trace">[  0.082200] Oops: 0000 [#1] SMP PTI</span>',
    '<span class="trace">[  0.082300] CPU: 2 PID: 1 Comm: swapper/0 Not tainted 6.8.0-hugohdev #1</span>',
    '<span class="trace">[  0.082400] RIP: 0010:dentry_kill+0x1a8/0x2f0</span>',
    '<span class="trace">[  0.082500] RSP: 0018:ffffc90000017d40 EFLAGS: 00010246</span>',
    '<span class="trace">[  0.082600] RAX: 0000000000000000 RBX: ffff888104a12c00 RCX: 0000000000000001</span>',
    '<span class="trace">[  0.082700] RDX: 0000000000000000 RSI: 0000000000000000 RDI: ffff888104a12c00</span>',
    '<span class="trace">[  0.082800] Call Trace:</span>',
    '<span class="trace">[  0.082900]  &lt;TASK&gt;</span>',
    '<span class="trace">[  0.083000]  vfs_write+0xc8/0x3a0</span>',
    '<span class="trace">[  0.083100]  ksys_write+0x67/0xe0</span>',
    '<span class="trace">[  0.083200]  do_syscall_64+0x5c/0x90</span>',
    '<span class="trace">[  0.083300]  entry_SYSCALL_64_after_hwframe+0x6e/0xd8</span>',
    '<span class="trace">[  0.083400] &lt;/TASK&gt;</span>',
    "",
    '<span class="trace">[  0.084000] Kernel panic - not syncing: Fatal exception</span>',
    '<span class="trace">[  0.084100] ---[ end Kernel panic - not syncing: Fatal exception ]---</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sudo systemctl start desktop',
    '<span class="err">Failed to start desktop.service: Unit desktop.service not found.</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> dmesg | tail -5',
    '<span class="trace">[81943.221054] Xorg(412): segfault at 7ffd45e00000 ip 000055a1b3c4f290 sp 00007ffd45dff9f8 error 4</span>',
    '<span class="trace">[81943.221056] Xorg(412): Code: 48 89 5c 24 08 48 89 6c 24 10 48 89 74 24 18 48 89 fc</span>',
    '<span class="trace">[81943.221058] Xorg(412): not in any mapping</span>',
    '<span class="trace">[81943.221059] Xorg(412): pgd=0 P4D=0</span>',
    '<span class="trace">[81943.221060] Xorg(412): process Xorg (pid=412) exited with signal 11</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> cat /var/log/Xorg.0.log | grep EE',
    '<span class="err">(EE) modeset(0): Page flip failed: -22 (Invalid argument)</span>',
    '<span class="err">(EE) GLX: Failed to initialize dri2 screen</span>',
    '<span class="err">(EE) AIGLX: reverting to software rendering</span>',
    '<span class="err">(EE) Failed to load module "intel" (module does not exist, 0)</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sudo reboot --force',
    '<span class="warn">\u26a0 Broadcast: rebooting (for real this time)...</span>',
    "",
    '<span class="trace">[  1.000000] systemd[1]: Started Crash recovery target (emergency.target).</span>',
    '<span class="trace">[  1.000100] systemd[1]: Triggering OnFailure= dependencies.</span>',
    '<span class="trace">[  1.000200] systemd[1]: Started Daily apt download activities.</span>',
    '<span class="trace">[  1.000300] systemd[1]: Started Restore /etc/resolv.conf if the system crashed.</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> fortune',
    'You will segfault today.',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sudo rm -rf / --no-preserve-root',
    "Nice try. This isn't production.",
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> echo $USER',
    'hugo',
    '<span class="prompt">hugo@hugohdev:~$</span> echo $PASSION',
    'portfolio_websites (and coffee)',
    "",
    '  <span class="dim">press x to return to bootloader</span>',
  ];

  const scrollEl = pre.parentElement;
  lines.forEach((l, i) => sched.after(() => {
    pre.insertAdjacentHTML("beforeend", l + "\n");
    scrollEl.scrollTop = scrollEl.scrollHeight;
  }, 120 * i));

  const onKey = (e) => {
    if ((e.key === "x" || e.key === "X") && pre.textContent.includes("press x")) {
      fsm.dispatch("back");
    }
  };
  document.addEventListener("keydown", onKey);
  return () => { sched.clear(); document.removeEventListener("keydown", onKey); };
}
