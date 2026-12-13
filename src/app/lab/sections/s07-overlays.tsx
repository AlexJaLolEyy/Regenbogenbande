"use client"

import { Button, Dropdown, Label, Modal } from "@heroui/react"
import { Option, Section } from "./lab-kit"

type Mode = "A" | "B" | "C" | "D"
const POP: Record<Mode, string> = { A: "", B: "lab-ov-b-pop", C: "", D: "lab-ov-d-pop" }
const DLG: Record<Mode, string> = { A: "", B: "lab-ov-b-dlg", C: "lab-ov-c-dlg", D: "lab-ov-d-dlg" }

function Overlays({ mode }: { mode: Mode }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Dropdown>
        <Button variant="secondary" data-lab-replay>Open menu</Button>
        <Dropdown.Popover className={POP[mode]}>
          <Dropdown.Menu>
            <Dropdown.Item id="edit" textValue="Edit"><Label>Edit</Label></Dropdown.Item>
            <Dropdown.Item id="copy" textValue="Copy link"><Label>Copy link</Label></Dropdown.Item>
            <Dropdown.Item id="del" textValue="Delete" variant="danger"><Label>Delete</Label></Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
      <Modal>
        <Button variant="secondary" data-lab-replay>Open modal</Button>
        <Modal.Backdrop>
          <Modal.Container className={DLG[mode]}>
            <Modal.Dialog className="sm:max-w-[360px]">
              <Modal.CloseTrigger />
              <Modal.Header><Modal.Heading>Rate this clip</Modal.Heading></Modal.Header>
              <Modal.Body><p className="text-body text-muted-foreground">Overlay option {mode}.</p></Modal.Body>
              <Modal.Footer><Button slot="close">Done</Button></Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}

export function OverlaySection() {
  return (
    <Section n={7} title="Overlays" motion note="Open the menu and the modal in each option. Close and reopen to compare.">
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
        <Option letter="A" label="HeroUI defaults" recommended tokens="as shipped"><Overlays mode="A" /></Option>
        <Option letter="B" label="Scale pop + rise" tokens="menu scale .97→1 · 200 ms from origin · modal y 8→0 · 280 ms"><Overlays mode="B" /></Option>
        <Option letter="C" label="Modal spring" tokens="modal scale .96→1 with slight overshoot · menu default"><Overlays mode="C" /></Option>
        <Option letter="D" label="Fade only" tokens="150 ms fade in, 120 ms out, no movement"><Overlays mode="D" /></Option>
      </div>
    </Section>
  )
}
