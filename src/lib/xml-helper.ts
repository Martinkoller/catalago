export const XmlHelper = {
  jsonToXml: (obj: any, rootName: string = 'root'): string => {
    let xml = ''
    if (typeof obj !== 'object' || obj === null) {
      return `<${rootName}>${obj}</${rootName}>`
    }

    if (Array.isArray(obj)) {
      obj.forEach((item) => {
        xml += XmlHelper.jsonToXml(item, rootName)
      })
      return xml
    }

    xml += `<${rootName}>`
    Object.keys(obj).forEach((key) => {
      const value = obj[key]
      if (Array.isArray(value)) {
        value.forEach((item) => {
          xml += XmlHelper.jsonToXml(item, key)
        })
      } else if (typeof value === 'object' && value !== null) {
        xml += XmlHelper.jsonToXml(value, key)
      } else {
        xml += `<${key}>${value}</${key}>`
      }
    })
    xml += `</${rootName}>`
    return xml
  },

  xmlToJson: (xml: string): any => {
    const parser = new DOMParser()
    const doc = parser.parseFromString(xml, 'application/xml')
    const errorNode = doc.querySelector('parsererror')
    if (errorNode) {
      throw new Error('Invalid XML')
    }

    const parseNode = (node: Node): any => {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.nodeValue?.trim()
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as Element
        const obj: any = {}
        const hasChildren = element.hasChildNodes()

        if (!hasChildren) return ''

        if (
          element.childNodes.length === 1 &&
          element.childNodes[0].nodeType === Node.TEXT_NODE
        ) {
          return element.childNodes[0].nodeValue?.trim()
        }

        Array.from(element.childNodes).forEach((child) => {
          if (child.nodeType === Node.ELEMENT_NODE) {
            const childElement = child as Element
            const childName = childElement.nodeName
            const childValue = parseNode(child)

            if (obj[childName]) {
              if (!Array.isArray(obj[childName])) {
                obj[childName] = [obj[childName]]
              }
              obj[childName].push(childValue)
            } else {
              obj[childName] = childValue
            }
          }
        })
        return obj
      }
    }

    return parseNode(doc.documentElement)
  },
}
