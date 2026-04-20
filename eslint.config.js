import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'
import css from '@eslint/css'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    files: ['**/*.{js,mjs,cjs,vue}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: globals.browser },
    rules: {
      'vue/multi-word-component-names': 'off', // Allow single word component names
      'vue/no-unused-vars': 'warn', // Warn on unused variables in Vue files
      '@typescript-eslint/no-unused-vars': 'warn', // Warn on unused TypeScript variables
      suppressImplicitAnyIndexErrors: true,
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
    },
  },
  pluginVue.configs['flat/essential'],
  { files: ['**/*.css'], plugins: { css }, language: 'css/css', extends: ['css/recommended'] },
])
