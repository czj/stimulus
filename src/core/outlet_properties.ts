import { Constructor } from "./constructor"
import { Controller } from "./controller"
import { readInheritableStaticArrayValues } from "./inheritable_statics"
import { capitalize, namespaceCamelize } from "./string_helpers"

export function OutletPropertiesBlessing<T>(constructor: Constructor<T>) {
  const outlets = readInheritableStaticArrayValues(constructor, "outlets")
  return outlets.reduce((properties: any, outletDefinition: any) => {
    return Object.assign(properties, propertiesForOutletDefinition(outletDefinition, outlets))
  }, {} as PropertyDescriptorMap)
}

function getOutletController(controller: Controller, element: Element, identifier: string) {
  return controller.application.getControllerForElementAndIdentifier(element, identifier)
}

function getControllerAndEnsureConnectedScope(controller: Controller, element: Element, outletName: string) {
  let outletController = getOutletController(controller, element, outletName)
  if (outletController) return outletController

  controller.application.router.proposeToConnectScopeForElementAndIdentifier(element, outletName)

  outletController = getOutletController(controller, element, outletName)
  if (outletController) return outletController
}

// A dash before an uppercase segment stays in the name (admin--UserStatus gives admin-UserStatusOutlet).
// The outlet also answers to the name without the dash, unless another of the controller's outlets has it.
export function outletPropertyNames(name: string, outlets: string[]) {
  const dashedName = namespaceCamelize(name)
  const camelizedName = dashedName.replace(/-([A-Z])/g, "$1")
  const taken = camelizedName == dashedName || outlets.some((outlet) => namespaceCamelize(outlet) == camelizedName)
  return taken ? [dashedName] : [dashedName, camelizedName]
}

function propertiesForOutletDefinition(name: string, outlets: string[]) {
  return outletPropertyNames(name, outlets).reduce(
    (properties, propertyName) => Object.assign(properties, propertiesForOutletName(name, propertyName)),
    {} as PropertyDescriptorMap
  )
}

function propertiesForOutletName(name: string, propertyName: string) {
  return {
    [`${propertyName}Outlet`]: {
      get(this: Controller) {
        const outletElement = this.outlets.find(name)
        const selector = this.outlets.getSelectorForOutletName(name)

        if (outletElement) {
          const outletController = getControllerAndEnsureConnectedScope(this, outletElement, name)

          if (outletController) return outletController

          throw new Error(
            `The provided outlet element is missing an outlet controller "${name}" instance for host controller "${this.identifier}"`
          )
        }

        throw new Error(
          `Missing outlet element "${name}" for host controller "${this.identifier}". Stimulus couldn't find a matching outlet element using selector "${selector}".`
        )
      },
    },

    [`${propertyName}Outlets`]: {
      get(this: Controller) {
        const outlets = this.outlets.findAll(name)

        if (outlets.length > 0) {
          return outlets
            .map((outletElement: Element) => {
              const outletController = getControllerAndEnsureConnectedScope(this, outletElement, name)

              if (outletController) return outletController

              console.warn(
                `The provided outlet element is missing an outlet controller "${name}" instance for host controller "${this.identifier}"`,
                outletElement
              )
            })
            .filter((controller) => controller) as Controller[]
        }

        return []
      },
    },

    [`${propertyName}OutletElement`]: {
      get(this: Controller) {
        const outletElement = this.outlets.find(name)
        const selector = this.outlets.getSelectorForOutletName(name)

        if (outletElement) {
          return outletElement
        } else {
          throw new Error(
            `Missing outlet element "${name}" for host controller "${this.identifier}". Stimulus couldn't find a matching outlet element using selector "${selector}".`
          )
        }
      },
    },

    [`${propertyName}OutletElements`]: {
      get(this: Controller) {
        return this.outlets.findAll(name)
      },
    },

    [`has${capitalize(propertyName)}Outlet`]: {
      get(this: Controller) {
        return this.outlets.has(name)
      },
    },
  }
}
