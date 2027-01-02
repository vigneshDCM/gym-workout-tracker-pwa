import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import { clearPageMemory } from '../shared/hooks/pageMemory'

beforeEach(clearPageMemory)
