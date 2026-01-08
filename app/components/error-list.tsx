export function ErrorList({
	id,
	errors,
	isFormError = false,
}: {
	id?: string
	errors?: Array<string | null | undefined>
	isFormError?: boolean
}) {
	const errorsToRender = errors?.filter(Boolean)
	if (!errorsToRender?.length) return null

	return (
		<ul id={id} className="flex flex-col gap-1">
			{errorsToRender.map((error, index) => (
				<li
					key={error || index}
					className="text-foreground-destructive text-sm md:text-md lg:text-lg"
				>
					{isFormError ? '• ' : null}
					{error}
				</li>
			))}
		</ul>
	)
}
