const { getDefaultConfig } = require('expo/metro-config')
const nativewind = require('nativewind/metro')

const config = getDefaultConfig(__dirname)
const withNativeWind = nativewind.withNativeWind || nativewind

module.exports = withNativeWind(config, { input: './global.css' })
