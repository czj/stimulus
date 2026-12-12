import { ApplicationTestCase } from "../../cases/application_test_case"
import { Controller } from "../../../core/controller"

const log: string[] = []

class ChatController extends Controller {
  static outlets = ["admin--UserStatus", "Selector--SelectOne--select-one"]

  declare readonly adminUserStatusOutlet: Controller
  declare readonly adminUserStatusOutlets: Controller[]
  declare readonly adminUserStatusOutletElement: Element
  declare readonly adminUserStatusOutletElements: Element[]
  declare readonly hasAdminUserStatusOutlet: boolean
  declare readonly SelectorSelectOneSelectOneOutlet: Controller

  adminUserStatusOutletConnected(_outlet: Controller, element: Element) {
    log.push(`connected:${element.id}`)
  }

  adminUserStatusOutletDisconnected(_outlet: Controller, element: Element) {
    log.push(`disconnected:${element.id}`)
  }

  "Selector-SelectOneSelectOneOutletConnected"(_outlet: Controller, element: Element) {
    log.push(`dashed connected:${element.id}`)
  }

  "Selector-SelectOneSelectOneOutletDisconnected"(_outlet: Controller, element: Element) {
    log.push(`dashed disconnected:${element.id}`)
  }
}

export default class OutletNamespacedIdentifierTests extends ApplicationTestCase {
  fixtureHTML = `
    <div id="chat" data-controller="chat" data-chat-admin--UserStatus-outlet=".status" data-chat-Selector--SelectOne--select-one-outlet=".select"></div>
    <div id="status1" class="status" data-controller="admin--UserStatus"></div>
    <div id="select1" class="select" data-controller="Selector--SelectOne--select-one"></div>
  `

  setupApplication() {
    log.length = 0
    this.application.register("chat", ChatController)
    this.application.register("admin--UserStatus", Controller)
    this.application.register("Selector--SelectOne--select-one", Controller)
  }

  get controller() {
    return this.application.getControllerForElementAndIdentifier(this.findElement("#chat"), "chat") as ChatController
  }

  async "test outlet properties and callbacks for namespaced identifiers with uppercase segments"() {
    const status = this.findElement("#status1")
    const select = this.findElement("#select1")
    const controller = this.controller as any

    this.assert.ok(this.controller.hasAdminUserStatusOutlet)
    this.assert.equal(this.controller.adminUserStatusOutlet.element, status)
    this.assert.equal(this.controller.adminUserStatusOutlets.length, 1)
    this.assert.equal(this.controller.adminUserStatusOutletElement, status)
    this.assert.deepEqual(this.controller.adminUserStatusOutletElements, [status])
    this.assert.equal(this.controller.SelectorSelectOneSelectOneOutlet.element, select)

    this.assert.ok(controller["hasAdmin-UserStatusOutlet"])
    this.assert.equal(controller["admin-UserStatusOutlet"].element, status)
    this.assert.equal(controller["Selector-SelectOneSelectOneOutlets"].length, 1)

    this.assert.deepEqual(log, ["connected:status1", "dashed connected:select1"])

    status.remove()
    select.remove()
    await this.nextFrame

    this.assert.deepEqual(log.slice(2), ["disconnected:status1", "dashed disconnected:select1"])
  }
}
