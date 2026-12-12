import { ApplicationTestCase } from "../../cases/application_test_case"
import { Controller } from "../../../core/controller"

const log: string[] = []

class ChatController extends Controller {
  static outlets = ["admin--user-status", "admin--UserStatus", "Admin--Badge"]

  adminUserStatusOutletConnected(_outlet: Controller, element: Element) {
    log.push(`adminUserStatusOutletConnected:${element.id}`)
  }

  "admin-UserStatusOutletConnected"(_outlet: Controller, element: Element) {
    log.push(`admin-UserStatusOutletConnected:${element.id}`)
  }

  AdminBadgeOutletConnected(_outlet: Controller, element: Element) {
    log.push(`AdminBadgeOutletConnected:${element.id}`)
  }

  "Admin-BadgeOutletConnected"(_outlet: Controller, element: Element) {
    log.push(`Admin-BadgeOutletConnected:${element.id}`)
  }
}

export default class OutletNamespacedIdentifierCollisionTests extends ApplicationTestCase {
  fixtureHTML = `
    <div id="chat" data-controller="chat" data-chat-admin--user-status-outlet=".lower" data-chat-admin--UserStatus-outlet=".upper" data-chat-Admin--Badge-outlet=".badge"></div>
    <div id="lower" class="lower" data-controller="admin--user-status"></div>
    <div id="upper" class="upper" data-controller="admin--UserStatus"></div>
    <div id="badge" class="badge" data-controller="Admin--Badge"></div>
  `

  setupApplication() {
    log.length = 0
    this.application.register("chat", ChatController)
    this.application.register("admin--user-status", Controller)
    this.application.register("admin--UserStatus", Controller)
    this.application.register("Admin--Badge", Controller)
  }

  get controller(): any {
    return this.application.getControllerForElementAndIdentifier(this.findElement("#chat"), "chat")
  }

  "test the name without the dash stays with the outlet that already had it"() {
    this.assert.equal(this.controller.adminUserStatusOutlet.element, this.findElement("#lower"))
    this.assert.deepEqual(this.controller.adminUserStatusOutletElements, [this.findElement("#lower")])
    this.assert.equal(this.controller["admin-UserStatusOutlet"].element, this.findElement("#upper"))
  }

  "test the dashed callback runs when both names are defined"() {
    this.assert.deepEqual(
      [...log].sort(),
      [
        "Admin-BadgeOutletConnected:badge",
        "admin-UserStatusOutletConnected:upper",
        "adminUserStatusOutletConnected:lower",
      ].sort()
    )
  }
}
