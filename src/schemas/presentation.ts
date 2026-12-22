import { z } from 'zod';

const PositionSchema = z.object({
    x: z.number(),
    y: z.number(),
})

const SizeSchema = z.object({
    width: z.number(),
    height: z.number(),
})

const FontSchema = z.object({
    size: z.number(),
    family: z.string(),
    color: z.string(),
})

const BaseSlideObjectSchema = z.object({
    id: z.string(),
    position: PositionSchema,
    size: SizeSchema,
})

const SolidBackgroundSchema = z.object({
    type: z.literal('solid'),
    color: z.string(),
})

const ImageBackgroundSchema = z.object({
    type: z.literal('image'),
    src: z.string(),
})

const GradientBackgroundSchema = z.object({
    type: z.literal('gradient'),
    gradientType: z.enum(['linear', 'radial']).optional(),
    colors: z.array(z.string()),
    angle: z.number().optional(),
})

const BackgroundSchema = z.discriminatedUnion('type', [
    SolidBackgroundSchema,
    ImageBackgroundSchema,
    GradientBackgroundSchema,
])


const TextObjectSchema = BaseSlideObjectSchema.extend({
    type: z.literal('text'),
    content: z.string(),
    font: FontSchema,
})

const ImageObjectSchema = BaseSlideObjectSchema.extend({
    type: z.literal('image'),
    src: z.string(),
})

const SlideObjectSchema = z.discriminatedUnion('type', [
    TextObjectSchema,
    ImageObjectSchema,
])

const SlideSchema = z.object({
    id: z.string(),
    background: BackgroundSchema,
    objects: z.array(SlideObjectSchema),
})

const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(200),
    slides: z.array(SlideSchema),
})
export {
    PresentationSchema,
    SlideSchema,
    SlideObjectSchema, 
    BackgroundSchema,
    FontSchema,
    SizeSchema,
    PositionSchema,
}

export type Position = z.infer<typeof PositionSchema>
export type Size = z.infer<typeof SizeSchema>
export type Font = z.infer<typeof FontSchema>
export type SolidBackground = z.infer<typeof SolidBackgroundSchema>
export type ImageBackground = z.infer<typeof ImageBackgroundSchema>
export type GradientBackground = z.infer<typeof GradientBackgroundSchema>
export type Background = z.infer<typeof BackgroundSchema>
export type SlideObject = z.infer<typeof SlideObjectSchema>
export type Slide = z.infer<typeof SlideSchema>
export type Presentation = z.infer<typeof PresentationSchema> //TODO одно и то же
export type TextObject = z.infer<typeof TextObjectSchema>
export type ImageObject = z.infer<typeof ImageObjectSchema>
export type BaseSlideObject = z.infer<typeof BaseSlideObjectSchema>

//export type PresentationInput = z.infer<typeof PresentationSchema>  //TODO одно и то же